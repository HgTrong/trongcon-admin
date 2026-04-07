import React from 'react';
import { Redirect, Route, Switch, withRouter } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingScreen } from '../components/LoadingScreen';
import Login from '../routes/auth/Login';
import AppRoutes from './AppRoutes';

function MainApp({ location }) {
  const { loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (location.pathname === '/') {
    return <Redirect to="/app/home" />;
  }

  return (
    <Switch>
      <Route exact path="/login" component={Login} />
      <Route path="/app" component={AppRoutes} />
    </Switch>
  );
}

export default withRouter(MainApp);
