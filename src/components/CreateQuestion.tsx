import React, { useState } from "react";
import axios from "axios";

const CreateQuestion: React.FC = () => {
  const [questionTitle, setQuestionTitle] = useState("");
  const [option1, setOption1] = useState("");
  const [option2, setOption2] = useState("");
  const [option3, setOption3] = useState("");
  const [option4, setOption4] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [difficultyLevel, setDifficultyLevel] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newQuestion = {
      questionTitle,
      option1,
      option2,
      option3,
      option4,
      rightAnswer: correctAnswer,
      difficultylevel: difficultyLevel,
      category,
    };

    try {
      await axios.post("http://localhost:8080/question/add", newQuestion);
      setMessage("Question added successfully!");
      // Clear form fields after successful submission
      setQuestionTitle("");
      setOption1("");
      setOption2("");
      setOption3("");
      setOption4("");
      setCorrectAnswer("");
      setDifficultyLevel("");
      setCategory("");
    } catch (error) {
      console.error("Error adding question:", error);
      setMessage("Failed to add question.");
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="text-center mb-4">Create a New Question</h2>

      {message && <div className="alert alert-info">{message}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Question Title:</label>
          <input
            type="text"
            className="form-control"
            value={questionTitle}
            onChange={(e) => setQuestionTitle(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Option 1:</label>
          <input
            type="text"
            className="form-control"
            value={option1}
            onChange={(e) => setOption1(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Option 2:</label>
          <input
            type="text"
            className="form-control"
            value={option2}
            onChange={(e) => setOption2(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Option 3:</label>
          <input
            type="text"
            className="form-control"
            value={option3}
            onChange={(e) => setOption3(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Option 4:</label>
          <input
            type="text"
            className="form-control"
            value={option4}
            onChange={(e) => setOption4(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Correct Answer:</label>
          <input
            type="text"
            className="form-control"
            value={correctAnswer}
            onChange={(e) => setCorrectAnswer(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Difficulty Level:</label>
          <select
            className="form-control"
            value={difficultyLevel}
            onChange={(e) => setDifficultyLevel(e.target.value)}
            required
          >
            <option value="">Select Difficulty</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Category:</label>
          <input
            type="text"
            className="form-control"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Add Question
        </button>

        {/* Back Button */}
        <button
          type="button"
          className="btn btn-secondary ms-2"
          onClick={() => (window.location.href = "http://localhost:3000")}
        >
          Back
        </button>
      </form>
    </div>
  );
};

export default CreateQuestion;
