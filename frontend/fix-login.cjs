const fs = require('fs');
const path = require('path');

const loginPath = path.join(__dirname, 'src', 'LoginPage.jsx');
const appPath = path.join(__dirname, 'src', 'App.jsx');

let loginCode = fs.readFileSync(loginPath, 'utf8');

// The replacement code for handleSubmit
const supabaseImport = `import { isValidPassword, PASSWORD_RULE_MESSAGE } from './utils/passwordValidation';
import { supabase } from './supabaseClient';`;

loginCode = loginCode.replace(
  `import { isValidPassword, PASSWORD_RULE_MESSAGE } from './utils/passwordValidation';`,
  supabaseImport
);

const oldUseEffectHooks = `  const [users, setUsers] = useState([]);

  // Load users from localStorage on mount
  useEffect(() => {
    const storedUsers = localStorage.getItem('eventHorizonUsers');
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    }
  }, []);`;

const newUseEffectHooks = `  useEffect(() => {
    // Supabase auth handles session
  }, []);`;

loginCode = loginCode.replace(oldUseEffectHooks, newUseEffectHooks);

const oldHandleSubmit = `  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setErrors({});
    
    // Simulate API call
    setTimeout(() => {
      if (isLogin) {
        // Login logic
        const user = users.find(u => u.email === formData.email);
        
        if (user && user.password === formData.password) {
          setSuccessMessage('Login successful! Redirecting...');
          setTimeout(() => {
            onLogin({
              ...user,
              type: user.userType
            });
          }, 1500);
        } else {
          setErrors({ general: 'Invalid email or password' });
        }
      } else {
        // Signup logic
        const userExists = users.some(u => u.email === formData.email);
        
        if (userExists) {
          setErrors({ email: 'Email already registered' });
        } else {
          const newUser = {
            id: \`USER-\${Date.now()}\`,
            name: formData.name,
            email: formData.email,
            password: formData.password,
            userType: userType,
            avatar: \`https://api.dicebear.com/7.x/avataaars/svg?seed=\${formData.email}\`,
            joinedDate: new Date().toISOString().split('T')[0],
            savedEvents: [],
            registeredEvents: [],
            stats: {
              eventsAttended: 0,
              prizesWon: 0,
              connections: 0,
              hoursSpent: 0
            }
          };
          
          const updatedUsers = [...users, newUser];
          setUsers(updatedUsers);
          localStorage.setItem('eventHorizonUsers', JSON.stringify(updatedUsers));
          
          setSuccessMessage('Account created successfully! Please log in.');
          setTimeout(() => {
            setIsLogin(true);
            setFormData({
              name: '',
              email: '',
              password: '',
              confirmPassword: '',
              agreeTerms: false
            });
            setSuccessMessage('');
          }, 2000);
        }
      }
      
      setIsLoading(false);
    }, 1500);
  };`;

const newHandleSubmit = `  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsLoading(true);
    setErrors({});
    
    if (isLogin) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        setErrors({ general: error.message });
      } else {
        setSuccessMessage('Login successful! Redirecting...');
        setTimeout(() => {
          onLogin({
            ...data.user,
            type: data.user.user_metadata?.userType || 'attendee'
          });
        }, 1500);
      }
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.name,
            userType: userType
          }
        }
      });
      
      if (error) {
        setErrors({ general: error.message });
      } else {
        setSuccessMessage('Account created successfully!');
        setTimeout(() => {
          setIsLogin(true);
          setFormData(prev => ({ ...prev, password: '', confirmPassword: '', agreeTerms: false }));
          setSuccessMessage('');
        }, 3000);
      }
    }
    
    setIsLoading(false);
  };`;

loginCode = loginCode.replace(oldHandleSubmit, newHandleSubmit);
fs.writeFileSync(loginPath, loginCode, 'utf8');

// Now modifying App.jsx to handle auth state initialization
let appCode = fs.readFileSync(appPath, 'utf8');

appCode = appCode.replace(
  `import LoginPage from './LoginPage';`,
  `import LoginPage from './LoginPage';\nimport { supabase } from './supabaseClient';`
);

const oldAppAuth = `  const initialUser = JSON.parse(localStorage.getItem('currentUser'));
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(initialUser));
  const [user, setUser] = useState(initialUser);`;

const newAppAuth = `  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setIsAuthenticated(true);
        setUser({ ...session.user, type: session.user.user_metadata?.userType || 'attendee' });
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setIsAuthenticated(true);
        setUser({ ...session.user, type: session.user.user_metadata?.userType || 'attendee' });
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);`;

appCode = appCode.replace(oldAppAuth, newAppAuth);

// Replace handleLogin/handleLogout to use Supabase
const oldHandleLogin = `  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('currentUser');
  };`;

const newHandleLogin = `  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setUser(null);
  };`;

appCode = appCode.replace(oldHandleLogin, newHandleLogin);
fs.writeFileSync(appPath, appCode, 'utf8');

console.log("Successfully patched LoginPage.jsx and App.jsx");
