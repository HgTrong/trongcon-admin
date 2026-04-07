import React from 'react';
import { Redirect, Route, Switch, withRouter } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../layouts/AppLayout';
import { routes } from '../routes';
import NotFoundPage from '../routes/error/NotFoundPage';

function isSuper(session) {
  if (!session?.token || !session.user) return false;
  return (session.user.roles || []).includes('super');
}

function AppRoutes({ match }) {
  const { session } = useAuth();

  if (!isSuper(session)) {
    return <Redirect to="/login" />;
  }

  return (
    <AppLayout>
      <Switch>
        {routes.map((route) => (
          <Route
            key={route.path}
            exact={route.exact !== false}
            path={`${match.url}/${route.path}`}
            component={route.component}
          />
        ))}
        <Route component={NotFoundPage} />
      </Switch>
    </AppLayout>
  );
}

export default withRouter(AppRoutes);
