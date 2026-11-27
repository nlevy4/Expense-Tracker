import {
  LuLayoutDashboard,
  LuHandCoins,
  LuWalletMinimal,
  LuLandmark,
  LuDatabase,
  LuHistory,
  LuFileText,
} from "react-icons/lu";


export const SIDE_MENU_DATA = [
  {
    id: "01",
    label: "Dashboard",
    icon: LuLayoutDashboard,
    path: "/dashboard",
  },
  {
    id: "02",
    label: "Income",
    icon: LuWalletMinimal,
    path: "/income",
  },
  {
    id: "03",
    label: "Expense",
    icon: LuHandCoins,
    path: "/expense",
  },
  {
    id: "04",
    label: "Accounts",
    icon: LuLandmark,
    path: "/accounts",
  },
  {
    id: "05",
    label: "History",
    icon: LuHistory,
    path: "/history",
  },
  {
    id: "06",
    label: "Reports",
    icon: LuFileText,
    path: "/reports",
  },
  {
    id: "07",
    label: "Data",
    icon: LuDatabase,
    path: "/data",
  },
];
