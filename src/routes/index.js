import Home from './home';
import Users from './users';
import Articles from './articles';
import Categories from './categories';
import Equipments from './equipments';
import Muscles from './muscles';
import Foods from './foods';
import Exercises from './exercises';
import Routines from './routines';
import Workouts from './workouts';
import CalorieCalculator from './tools/calorie';
import MacroCalculator from './tools/macros';
import OneRepMaxCalculator from './tools/onerepmax';
import MealPlans from './mealPlans';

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
  {
    path: 'foods',
    name: 'Foods',
    icon: 'FireOutlined',
    component: Foods,
    exact: true,
  },
  {
    path: 'exercises',
    name: 'Exercises',
    icon: 'ThunderboltOutlined',
    component: Exercises,
    exact: true,
  },
  {
    path: 'routines',
    name: 'Routines',
    icon: 'ScheduleOutlined',
    component: Routines,
    exact: true,
  },
  {
    path: 'workouts',
    name: 'Workouts',
    icon: 'FundOutlined',
    component: Workouts,
    exact: true,
  },
  {
    path: 'meal-plans',
    name: 'Meal plans',
    icon: 'CalendarOutlined',
    component: MealPlans,
    exact: true,
  },
  {
    path: 'tools/calorie',
    name: 'Calorie calculator',
    icon: 'CalculatorOutlined',
    component: CalorieCalculator,
    exact: true,
  },
  {
    path: 'tools/macros',
    name: 'Macro calculator',
    icon: 'CalculatorOutlined',
    component: MacroCalculator,
    exact: true,
  },
  {
    path: 'tools/one-rep-max',
    name: 'One rep max',
    icon: 'LineChartOutlined',
    component: OneRepMaxCalculator,
    exact: true,
  },
];
