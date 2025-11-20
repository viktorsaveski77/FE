import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Quiz.css"; // Custom styles

interface QuestionWrapper {
  id: number;
  questionTitle: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
}

interface Response {
  id: number;
  response: string;
}

const Quiz: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>(); // Get quizId from URL params
  const navigate = useNavigate(); // For navigation
  const [questions, setQuestions] = useState<QuestionWrapper[]>([]);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [correctAnswers, setCorrectAnswers] = useState<number | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false); // State for popup

  // Fetch the quiz questions from the backend
  useEffect(() => {
    if (quizId) {
      axios
        .get(`http://localhost:8080/quiz/get/${quizId}`)
        .then((response) => {
          console.log("Response from API:", response.data); // Debugging log
          if (response.data && response.data.questions) {
            setQuestions(response.data.questions);
          } else {
            throw new Error("Invalid API response");
          }
          setLoading(false);
        })
        .catch((error) => {
          console.error("Error fetching quiz:", error);
          setError("Failed to load questions.");
          setLoading(false);
        });
    }
  }, [quizId]);

  // Handle option selection for each question
  const handleOptionSelect = (questionId: number, answer: string) => {
    setAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: answer,
    }));
  };

  // Open confirmation modal
  const confirmSubmit = () => {
    setShowConfirmation(true);
  };

  // Handle quiz submission after confirmation
  const handleSubmit = () => {
    setShowConfirmation(false); // Close the modal

    const responses: Response[] = questions.map((q) => ({
      id: q.id,
      response: answers[q.id] || "", // Send an empty string if no answer is selected
    }));

    axios
      .post(`http://localhost:8080/quiz/submit/${quizId}`, responses, {
        headers: { "Content-Type": "application/json" },
      })
      .then((response) => {
        setCorrectAnswers(response.data); // Backend returns number of correct answers
      })
      .catch((error) => {
        console.error("Error submitting quiz:", error);
        alert("Failed to submit answers.");
      });
  };

  // Handle going back to localhost:3000
  const handleGoBack = () => {
    window.location.href = "http://localhost:3000"; // Redirect to localhost:3000
  };

  // Render loading or error message
  if (loading) return <p className="text-center mt-5">Loading...</p>;
  if (error) return <p className="text-danger text-center mt-5">{error}</p>;
  if (!questions.length)
    return <p className="text-center mt-5">No questions found.</p>;

  return (
    <div className="container quiz-container">
      <h2 className="text-center mt-4 quiz-title">Quiz</h2>
      {questions.map((q) => (
        <div key={q.id} className="card quiz-card">
          <div className="card-body">
            <h5 className="card-title">{q.questionTitle}</h5>
            <ul className="list-group">
              {[q.option1, q.option2, q.option3, q.option4].map(
                (option, index) => (
                  <li
                    key={index}
                    className={`list-group-item ${
                      answers[q.id] === option ? "selected" : ""
                    }`}
                    onClick={() => handleOptionSelect(q.id, option)}
                  >
                    {option}
                  </li>
                )
              )}
            </ul>
          </div>
        </div>
      ))}

      {/* Bottom button container */}
      <div className="quiz-footer">
        <button className="btn btn-secondary" onClick={handleGoBack}>
          Back to Home
        </button>
        {correctAnswers === null ? (
          <button className="btn btn-primary" onClick={confirmSubmit}>
            Submit Answers
          </button>
        ) : (
          <h4 className="text-success">
            You got {correctAnswers} correct answers!
          </h4>
        )}
      </div>

      {/* Confirmation Popup */}
      {showConfirmation && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h4>Are you sure you want to submit the quiz?</h4>
            <div className="modal-buttons">
              <button
                className="btn btn-danger"
                onClick={() => setShowConfirmation(false)}
              >
                Cancel
              </button>
              <button className="btn btn-success" onClick={handleSubmit}>
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quiz;
