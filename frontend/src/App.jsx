import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";

import ProjectList from "./pages/Projects/ProjectList.jsx";
import ProjectCreate from "./pages/Projects/ProjectCreate.jsx";
import ProjectDetails from "./pages/Projects/ProjectDetails.jsx";

import TaskList from "./pages/Tasks/TaskList.jsx";
import TaskCreate from "./pages/Tasks/TaskCreate.jsx";
import TaskDetails from "./pages/Tasks/TaskDetails.jsx";

import Layout from "./components/Layout/Layout.jsx";
import { ThemeProvider } from "./context/ThemeProvider";

const PrivateRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* PROTECTED ROUTES */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </PrivateRoute>
            }
          />

          {/* PROJECT ROUTES */}
          <Route
            path="/projects"
            element={
              <PrivateRoute>
                <Layout>
                  <ProjectList />
                </Layout>
              </PrivateRoute>
            }
          />

          <Route
            path="/projects/create"
            element={
              <PrivateRoute>
                <Layout>
                  <ProjectCreate />
                </Layout>
              </PrivateRoute>
            }
          />

          <Route
            path="/projects/:id"
            element={
              <PrivateRoute>
                <Layout>
                  <ProjectDetails />
                </Layout>
              </PrivateRoute>
            }
          />

          {/* TASK ROUTES */}
          <Route
            path="/tasks"
            element={
              <PrivateRoute>
                <Layout>
                  <TaskList />
                </Layout>
              </PrivateRoute>
            }
          />

          <Route
            path="/tasks/create"
            element={
              <PrivateRoute>
                <Layout>
                  <TaskCreate />
                </Layout>
              </PrivateRoute>
            }
          />

          <Route
            path="/tasks/:id"
            element={
              <PrivateRoute>
                <Layout>
                  <TaskDetails />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;