                                                                                                                                                                import { useState, useEffect } from 'react';

import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';

import { LoginSection } from './components/LoginSection';

import { PostLoginDashboard } from './components/post-login/PostLoginDashboard';

import { Header } from './components/Header';

import { ProtectedRoute } from './components/ProtectedRoute';



import HomePage from './pages/HomePage';

import ManualHome from './pages/ManualHome';

import DirectoratePage from './pages/DirectoratePage';

import GroupDocsPage from './pages/GroupDocsPage';

import DEPPage from './pages/DEPPage';

import DEPDocumentsPage from './pages/DEPDocumentsPage';

import GCFPage from './pages/GCFPage';

import GCFDocumentsPage from './pages/GCFDocumentsPage';

import RamalPage from './pages/RamalPage';

import Sessions from './pages/Sessions';

import FullProfile from './pages/FullProfile';

import Settings from './pages/Settings';

import AddDocument from './pages/AddDocument';

import AdminUsers from './pages/AdminUsers';




import { api, clearUser, getUser } from './lib/api';

export default function App() {

  // authentication state: null while we are validating, boolean afterwards

  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {

    (async () => {

      if (typeof window === 'undefined') {

        setIsLoggedIn(false);

        return;

      }



      const publicStartPaths = ['/', '/inicio', '/login'];

      if (publicStartPaths.includes(location.pathname)) {

        setIsLoggedIn(false);

        return;

      }



      try {

        const storedUser = getUser();

        if (!storedUser) {

          setIsLoggedIn(false);

          return;

        }



        await api.me();

        setIsLoggedIn(true);

      } catch (err) {

        clearUser();

        setIsLoggedIn(false);

      }

    })();

  }, []);

  const [searchQuery, setSearchQuery] = useState('');


  

  const [textScale, setTextScale] = useState(() => {

    if (typeof window !== 'undefined') {

      return parseFloat(localStorage.getItem('textScale') || '1');

    }

    return 1;

  });



  useEffect(() => {

    const root = document.documentElement;

    root.style.setProperty('--text-scale', textScale.toString());

    

    root.style.fontSize = (16 * textScale) + 'px';

  }, [textScale]);



  const handleTextScaleChange = (scale: number) => {

    setTextScale(scale);

    localStorage.setItem('textScale', scale.toString());

  };



  

  const doLogout = async () => {

    try {

      await api.logout();

    } catch {

      // ignore

    }

    clearUser();

    setIsLoggedIn(false);

    navigate("/", { replace: true });

  };



  

  useEffect(() => {

    if (isLoggedIn === null) return; // aguardando validação

    if (isLoggedIn && location.pathname === '/login') {

      navigate('/dashboard');

    } else if (!isLoggedIn && location.pathname.startsWith('/manual')) {

      // Only redirect from /manual routes when not logged in

      // Don't redirect from /dashboard - let ProtectedRoute and doLogout handle it

      navigate('/login');

    }

  }, [isLoggedIn, location.pathname, navigate]);



  if (isLoggedIn === null) {

    return (

      <div className="min-h-screen bg-app flex items-center justify-center">

        <div className="text-sm text-muted-foreground">Carregando...</div>

      </div>

    );

  }



  const routes = (
    <Routes key={location.search}>

      <Route path="/" element={<Navigate to="/inicio" replace />} />



      <Route path="/inicio" element={

        <HomePage 

          isLoggedIn={isLoggedIn} 

          onLogout={doLogout} 

          onLoginClick={() => navigate('/login')}

          searchQuery={searchQuery} 

          setSearchQuery={setSearchQuery}

          textScale={textScale}

          onTextScaleChange={handleTextScaleChange}

        />

      } />



      <Route path="/login" element={

        <div className="min-h-screen bg-app login-page">

          <Header 

            isLoggedIn={isLoggedIn} 

            mode="public"

            onLogout={doLogout} 

            onBackClick={() => navigate('/')}

            showBackButton={true}

            textScale={textScale}

            onTextScaleChange={handleTextScaleChange}

          />

          <main className="login-page__main">

            <LoginSection onLogin={() => {

              setIsLoggedIn(true);

              navigate('/dashboard');

            }} />

          </main>

        </div>

      } />



      <Route path="/dashboard" element={null} />
      <Route path="/agenda" element={null} />

      <Route path="/sessions" element={

        <Sessions />

      } />



      <Route path="/perfil" element={<FullProfile />} />

      <Route path="/configuracoes" element={<Settings />} />



      <Route path="/add-document" element={

        <ProtectedRoute isLoggedIn={isLoggedIn}>

          <AddDocument />

        </ProtectedRoute>

      } />



      <Route path="/admin/users" element={

        <ProtectedRoute isLoggedIn={isLoggedIn}>

          <AdminUsers />

        </ProtectedRoute>

      } />






      <Route path="/manual" element={

        <ManualHome

          isLoggedIn={isLoggedIn}

          onLogout={doLogout}

          onLoginClick={() => navigate('/login')}

          textScale={textScale}

          onTextScaleChange={handleTextScaleChange}

        />

      } />



      <Route path="/manual/:directorateSlug" element={

        <DirectoratePage

          isLoggedIn={isLoggedIn}

          onLogout={doLogout}

          onLoginClick={() => navigate('/login')}

          textScale={textScale}

          onTextScaleChange={handleTextScaleChange}


        />

      } />



      <Route path="/manual/:directorateSlug/:groupSlug" element={

        <GroupDocsPage

          isLoggedIn={isLoggedIn}

          onLogout={doLogout}

          onLoginClick={() => navigate('/login')}

          textScale={textScale}

          onTextScaleChange={handleTextScaleChange}


        />

      } />



      <Route path="/dep" element={

        <DEPPage

          isLoggedIn={isLoggedIn}

          onLogout={doLogout}

          onLoginClick={() => navigate('/login')}

          textScale={textScale}

          onTextScaleChange={handleTextScaleChange}


        />

      } />



      <Route path="/dep/:groupSlug" element={

        <DEPDocumentsPage

          isLoggedIn={isLoggedIn}

          onLogout={doLogout}

          onLoginClick={() => navigate('/login')}

          textScale={textScale}

          onTextScaleChange={handleTextScaleChange}


        />

      } />



      <Route path="/gcf" element={

        <GCFPage

          isLoggedIn={isLoggedIn}

          onLogout={doLogout}

          onLoginClick={() => navigate('/login')}

          textScale={textScale}

          onTextScaleChange={handleTextScaleChange}


        />

      } />



      <Route path="/gcf/:groupSlug" element={

        <GCFDocumentsPage

          isLoggedIn={isLoggedIn}

          onLogout={doLogout}

          onLoginClick={() => navigate('/login')}

          textScale={textScale}

          onTextScaleChange={handleTextScaleChange}


        />

      } />



      <Route path="/ramais" element={

        <RamalPage

          isLoggedIn={isLoggedIn}

          onLogout={doLogout}

          onLoginClick={() => navigate('/login')}

          textScale={textScale}

          onTextScaleChange={handleTextScaleChange}


        />

      } />

    </Routes>
  );

  const showAuthenticatedLayout = isLoggedIn && !['/', '/inicio', '/login'].includes(location.pathname);
  return (
    <div className="app-blue-background">
      {showAuthenticatedLayout
        ? <PostLoginDashboard onLogout={doLogout}>{routes}</PostLoginDashboard>
        : <div key={location.pathname + location.search} className="page-transition-shell">{routes}</div>}
    </div>
  );
}

