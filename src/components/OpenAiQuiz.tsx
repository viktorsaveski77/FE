import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import "./Quiz.css"; // Reuse the same CSS from Quiz component

interface QuestionWrapper {
  questionTitle: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correctAnswer: string; // OpenAI response will contain this
}

const OpenAiQuiz: React.FC = () => {
  const { category, numQ } = useParams<{ category: string; numQ: string }>(); // Get category & number of questions from URL
  const [questions, setQuestions] = useState<QuestionWrapper[]>([]);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [correctAnswers, setCorrectAnswers] = useState<number | null>(null);

  // Fetch quiz questions from OpenAI endpoint
  useEffect(() => {
    if (category && numQ) {
      axios
        .get(`http://localhost:8080/openai-quiz/generate/openai`, {
          params: { category, numQ: Number(numQ) },
        })
        .then((response) => {
          setQuestions(response.data);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Error fetching OpenAI quiz:", error);
          setError("Failed to load questions.");
          setLoading(false);
        });
    }
  }, [category, numQ]);

  // Handle answer selection
  const handleOptionSelect = (index: number, answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [index]: answer,
    }));
  };

  // Handle quiz submission
  const handleSubmit = () => {
    let correctCount = 0;
    questions.forEach((q, index) => {
      if (answers[index] === q.correctAnswer) {
        correctCount++;
      }
    });
    setCorrectAnswers(correctCount);
  };

  // Show loading/error messages
  if (loading) return <p className="text-center mt-5">Loading...</p>;
  if (error) return <p className="text-danger text-center mt-5">{error}</p>;
  if (!questions.length)
    return <p className="text-center mt-5">No questions found.</p>;

  return (
    <div className="container quiz-container">
      <h2 className="text-center mt-4 quiz-title">
        OpenAI Quiz - {category} ({numQ} Questions)
      </h2>
      {questions.map((q, index) => (
        <div key={index} className="card quiz-card">
          <div className="card-body">
            <h5 className="card-title">{q.questionTitle}</h5>
            <ul className="list-group">
              {[q.option1, q.option2, q.option3, q.option4].map((option, i) => (
                <li
                  key={i}
                  className={`list-group-item ${
                    answers[index] === option ? "selected" : ""
                  }`}
                  onClick={() => handleOptionSelect(index, option)}
                >
                  {option}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}

      <div className="text-center mt-4">
        {correctAnswers === null ? (
          <button className="btn btn-primary" onClick={handleSubmit}>
            Submit Answers
          </button>
        ) : (
          <h4 className="text-success">
            You got {correctAnswers} correct answers!
          </h4>
        )}
      </div>
    </div>
  );
};

export default OpenAiQuiz;
