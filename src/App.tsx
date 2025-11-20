import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import QuizList from "./components/QuizList";
import Quiz from "./components/Quiz";
import CreateQuiz from "./components/CreateQuiz";
import OpenAiQuiz from "./components/OpenAiQuiz";
import CreateQuestion from "./components/CreateQuestion";
import User from "./components/User";
import Login from "./components/Login";
import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import AIProfessor from "./components/AI/AIProfessor";
import AIAgent from "./components/AI/AIAgent";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("jwtToken");

    if (token) {
      try {
        const decodedToken: any = jwtDecode(token);

        let role = null;
        if (decodedToken.role) {
          role = decodedToken.role;
        } else if (decodedToken.roles) {
          if (typeof decodedToken.roles === "string") {
            if (decodedToken.roles.includes("PROFESSOR")) {
              role = "PROFESSOR";
            }
          } else if (Array.isArray(decodedToken.roles)) {
            if (
              decodedToken.roles.includes("PROFESSOR") ||
              decodedToken.roles.includes("ROLE_PROFESSOR")
            ) {
              role = "PROFESSOR";
            }
          }
        }

        setUserRole(role);
        setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
        setUserRole(null);
      }
    } else {
      setIsAuthenticated(false);
      setUserRole(null);
    }
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  const PrivateRoute = ({
    component: Component,
    requiredRole = null,
    requireAuth = false,
    ...rest
  }: any) => {
    if (requireAuth && !isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    if (requiredRole && userRole !== requiredRole) {
      return <Navigate to="/" replace />;
    }

    return <Component {...rest} />;
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <Navigate to="/quizzes" replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/sign-up" element={<User />} />

          {/* Restrict access to quizzes */}
          <Route
            path="/quizzes"
            element={<PrivateRoute component={QuizList} requireAuth={true} />}
          />
          <Route
            path="/quiz/:quizId"
            element={<PrivateRoute component={Quiz} requireAuth={true} />}
          />
          <Route
            path="/openai-quiz/:category/:numQ"
            element={<PrivateRoute component={OpenAiQuiz} requireAuth={true} />}
          />

          <Route
            path="/create-quiz"
            element={
              <PrivateRoute
                component={CreateQuiz}
                requireAuth={true}
                requiredRole="PROFESSOR"
              />
            }
          />

          <Route
            path="/question/create"
            element={
              <PrivateRoute
                component={CreateQuestion}
                requireAuth={true}
                requiredRole="PROFESSOR"
              />
            }
          />

          <Route
            path="/user"
            element={<PrivateRoute component={User} requireAuth={true} />}
          />
          <Route
            path="/ai-professor"
            element={
              <PrivateRoute
                component={AIProfessor}
                requireAuth={true}
                requiredRole="PROFESSOR"
              />
            }
          />
          <Route
            path="/ai-agent"
            element={
              <PrivateRoute
                component={AIAgent}
                requireAuth={true}
                requiredRole="PROFESSOR"
              />
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
