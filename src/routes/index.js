import Home from './home';
import Users from './users';
import Articles from './articles';
import Categories from './categories';
import Equipments from './equipments';
import Muscles from './muscles';

export const routes = [
  {
    path: 'home',
    name: 'Home',
    icon: 'HomeOutlined',
    component: Home,
    exact: true,
  },
  {
    path: 'users',
    name: 'Users',
    icon: 'UserOutlined',
    component: Users,
    exact: true,
  },
  {
    path: 'articles',
    name: 'Articles',
    icon: 'FileTextOutlined',
    component: Articles,
    exact: true,
  },
  {
    path: 'categories',
    name: 'Categories',
    icon: 'AppstoreOutlined',
    component: Categories,
    exact: true,
  },
  {
    path: 'equipments',
    name: 'Equipments',
    icon: 'ToolOutlined',
    component: Equipments,
    exact: true,
  },
  {
    path: 'muscles',
    name: 'Muscles',
    icon: 'AppstoreOutlined',
    component: Muscles,
    exact: true,
  },
];
