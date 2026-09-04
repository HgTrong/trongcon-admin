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
import Branches from './branches';
import Trainers from './trainers';
import SubscriptionPlans from './subscriptionPlans';
import UserSubscriptions from './userSubscriptions';
import GymMembershipPlans from './gymMembershipPlans';
import UserGymMemberships from './userGymMemberships';
import WalkInRegister from './walkInRegister';
import GymCheckIns from './gymCheckIns';
import SessionReviews from './sessionReviews';
import GroupClasses from './groupClasses';
import RevenueShare from './revenueShare';
import PTEarnings from './ptEarnings';
import UserPTPackages from './userPTPackages';
import Revenue from './revenue';
import EmailTemplates from './emailTemplates';
import Faqs from './faqs';

export const routes = [
  { path: 'home', name: 'Trang chủ', icon: 'HomeOutlined', component: Home, exact: true },
  { path: 'revenue', name: 'Doanh thu', icon: 'FundOutlined', component: Revenue, exact: true },
  { path: 'email-templates', name: 'Mẫu email', icon: 'MailOutlined', component: EmailTemplates, exact: true },
  { path: 'faqs', name: 'FAQ', icon: 'QuestionCircleOutlined', component: Faqs, exact: true },
  { path: 'users', name: 'Người dùng', icon: 'UserOutlined', component: Users, exact: true },
  { path: 'subscription-plans', name: 'Gói Premium', icon: 'CrownOutlined', component: SubscriptionPlans, exact: true },
  { path: 'user-subscriptions', name: 'Đăng ký Premium', icon: 'ScheduleOutlined', component: UserSubscriptions, exact: true },
  { path: 'gym-membership-plans', name: 'Gói thẻ hội viên', icon: 'IdcardOutlined', component: GymMembershipPlans, exact: true },
  { path: 'walk-in-register', name: 'Đăng ký tại quầy', icon: 'UserAddOutlined', component: WalkInRegister, exact: true },
  { path: 'user-gym-memberships', name: 'Hội viên gym', icon: 'IdcardOutlined', component: UserGymMemberships, exact: true },
  { path: 'gym-check-ins', name: 'QR Check-in', icon: 'QrcodeOutlined', component: GymCheckIns, exact: true },
  { path: 'session-reviews', name: 'Buổi tập chờ duyệt', icon: 'CheckCircleOutlined', component: SessionReviews, exact: true },
  { path: 'group-classes', name: 'Lớp nhóm', icon: 'CalendarOutlined', component: GroupClasses, exact: true },
  { path: 'user-pt-packages', name: 'Gói PT đã bán', icon: 'IdcardOutlined', component: UserPTPackages, exact: true },
  { path: 'revenue-share', name: 'Chia doanh thu', icon: 'PieChartOutlined', component: RevenueShare, exact: true },
  { path: 'pt-earnings', name: 'Thu nhập PT', icon: 'FundOutlined', component: PTEarnings, exact: true },
  { path: 'branches', name: 'Chi nhánh', icon: 'BankOutlined', component: Branches, exact: true },
  { path: 'trainers', name: 'HLV (PT)', icon: 'IdcardOutlined', component: Trainers, exact: true },
  { path: 'articles', name: 'Bài viết', icon: 'FileTextOutlined', component: Articles, exact: true },
  { path: 'categories', name: 'Danh mục', icon: 'AppstoreOutlined', component: Categories, exact: true },
  { path: 'equipments', name: 'Dụng cụ', icon: 'ToolOutlined', component: Equipments, exact: true },
  { path: 'muscles', name: 'Nhóm cơ', icon: 'AppstoreOutlined', component: Muscles, exact: true },
  { path: 'foods', name: 'Thực phẩm', icon: 'FireOutlined', component: Foods, exact: true },
  { path: 'exercises', name: 'Bài tập', icon: 'ThunderboltOutlined', component: Exercises, exact: true },
  { path: 'routines', name: 'Giáo án', icon: 'ScheduleOutlined', component: Routines, exact: true },
  { path: 'workouts', name: 'Buổi tập', icon: 'FundOutlined', component: Workouts, exact: true },
  { path: 'meal-plans', name: 'Thực đơn', icon: 'CalendarOutlined', component: MealPlans, exact: true },
  { path: 'tools/calorie', name: 'Máy tính calo', icon: 'CalculatorOutlined', component: CalorieCalculator, exact: true },
  { path: 'tools/macros', name: 'Máy tính macro', icon: 'CalculatorOutlined', component: MacroCalculator, exact: true },
  { path: 'tools/one-rep-max', name: 'Máy tính 1RM', icon: 'LineChartOutlined', component: OneRepMaxCalculator, exact: true },
];
