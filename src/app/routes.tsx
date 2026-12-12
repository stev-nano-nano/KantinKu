import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './AppLayout'
import { Home } from '../pages/Home'
import { useApp } from './context'
import { Maintenance } from '../features/admin/Maintenance'
import { NotFound } from '../pages/NotFound'
import { Provider } from './Provider'
import { Workspace } from '../components/Workspace'
import { Auth } from '../pages/Auth'
import { Catalog, Detail, StudentDashboard } from '../features/student/Catalog'
import { CartPage } from '../features/student/Cart'
import { Orders } from '../features/orders/Orders'
import { SellerDashboard } from '../features/seller/Dashboard'
import { MenuManager } from '../features/seller/MenuManager'
import { Accounts, AdminDashboard } from '../features/admin/Admin'

import { StallDirectory, StallDetail, StallEditor } from '../features/stalls/Stalls'
import { StudentProfile } from '../pages/Profile'

function SellerPreviewRedirect() {
  const { store } = useApp()
  const stall = store.stalls.find(s => s.active && s.ownerActive)
  return <Navigate replace to={stall ? '/stan/' + stall.id : '/stan'} />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Provider />}>
        <Route element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="menu" element={<div className="frame public-catalog"><Catalog publicPage /></div>} />
          <Route path="pratinjau/mahasiswa" element={<Navigate replace to="/menu" />} />
          <Route path="pratinjau/penjual" element={<SellerPreviewRedirect />} />
          <Route path="*" element={<NotFound />} />
          <Route path="stan" element={<StallDirectory />} />
          <Route path="stan/:id" element={<StallDetail />} />
          <Route path="admin/login" element={<Auth key="admin" admin />} />
          <Route path="login" element={<Auth key="login" />} />
          <Route path="register" element={<Auth key="register" signup />} />
        </Route>
        <Route path="student" element={<Workspace role="student" />}>
          <Route index element={<StudentDashboard />} />
          <Route path="stalls" element={<StallDirectory />} /><Route path="stalls/:id" element={<StallDetail />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="menu" element={<Catalog />} />
          <Route path="menu/:id" element={<Detail />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="orders" element={<Orders key="active" />} />
          <Route path="history" element={<Orders key="completed" history />} />
        </Route>
        <Route path="seller" element={<Workspace role="seller" />}>
          <Route path="stall" element={<StallEditor />} />
          <Route index element={<SellerDashboard />} />
          <Route path="menu" element={<MenuManager key="menu" />} />
          <Route path="stock" element={<MenuManager key="stock" stockOnly />} />
          <Route path="orders" element={<Orders />} />
        </Route>
        <Route path="admin" element={<Workspace role="admin" />}>
          <Route path="stalls" element={<StallDirectory monitoring />} />
          <Route index element={<AdminDashboard />} />
          <Route path="pemeliharaan" element={<Maintenance />} />
          <Route path="students" element={<Accounts key="students" role="student" />} />
          <Route path="sellers" element={<Accounts key="sellers" role="seller" />} />
          <Route path="menu" element={<MenuManager monitoring />} />
          <Route path="orders" element={<Orders />} />
        </Route>
      </Route>
    </Routes>
  )
}
