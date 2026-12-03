import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Ingredients from "../pages/Ingredients";
import Dishes from "../pages/Dishes";
import DishDetail from "../pages/DishDetail";
import DishForm from "../pages/DishForm";
import Pantry from "../pages/Pantry";
import ShoppingList from "../pages/ShoppingList";
import Profile from "../pages/Profile";
import NotFound from "../pages/NotFound";

const guard = (element) => <ProtectedRoute>{element}</ProtectedRoute>;

function AppRoutes() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/ingredients" element={<Ingredients />} />

          <Route path="/dishes" element={guard(<Dishes />)} />
          <Route path="/dishes/new" element={guard(<DishForm />)} />
          <Route path="/dishes/:id" element={guard(<DishDetail />)} />
          <Route path="/dishes/:id/edit" element={guard(<DishForm />)} />

          <Route path="/pantry" element={guard(<Pantry />)} />
          <Route path="/shopping-list" element={guard(<ShoppingList />)} />
          <Route path="/profile" element={guard(<Profile />)} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default AppRoutes;
