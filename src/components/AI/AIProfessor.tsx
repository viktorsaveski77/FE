import React, { useState } from "react";
import "./AIProfessor.css";

interface AIQuestion {
  question: string;
}

const AIProfessor: React.FC = () => {
  const [category, setCategory] = useState("");
  const [numQuestions, setNumQuestions] = useState(1);
  const [numAnswers, setNumAnswers] = useState(1);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<AIQuestion[]>([]);
  const [error, setError] = useState("");

  const handleAskAI = async () => {
    setLoading(true);
    setError("");
    setQuestions([]);
    try {
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer   ",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Quiz App",
          },
          body: JSON.stringify({
            model: "x-ai/grok-4-fast:free",
            messages: [
              {
                role: "user",
                content: `Generate me ${numQuestions} questions from the category ${category}, each with ${numAnswers} possible answers. Format as: Question, then answers as a list.`,
              },
            ],
          }),
        }
      );
      if (!response.ok) throw new Error("Failed to fetch AI questions");
      const data = await response.json();
      // Extract questions from the AI response
      let questionsList: AIQuestion[] = [];
      if (
        data.choices &&
        data.choices[0] &&
        data.choices[0].message &&
        data.choices[0].message.content
      ) {
        // Try to split the response into questions
        const content = data.choices[0].message.content;
        questionsList = content
          .split(/\n|\r|\d+\.|\•|\-/)
          .map((q: string) => q.trim())
          .filter((q: string) => q.length > 0)
          .map((q: string) => ({ question: q }));
      }
      setQuestions(questionsList);
    } catch (err: any) {
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-professor-container">
      <h2>AI Professor</h2>
      <div className="ai-form">
        <label htmlFor="category">Category</label>
        <input
          id="category"
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <label htmlFor="numQuestions">Number of Questions</label>
        <input
          id="numQuestions"
          type="number"
          min={1}
          step={1}
          max={20}
          placeholder="Number of Questions"
          value={numQuestions === 0 ? "" : numQuestions}
          onChange={(e) => {
            const val =
              e.target.value === ""
                ? 0
                : Math.max(0, Math.floor(Number(e.target.value)));
            setNumQuestions(val);
          }}
          onBlur={() => {
            if (numQuestions < 1) setNumQuestions(1);
          }}
        />
        <label htmlFor="numAnswers">Number of Answers</label>
        <input
          id="numAnswers"
          type="number"
          min={1}
          step={1}
          max={10}
          placeholder="Number of Answers"
          value={numAnswers === 0 ? "" : numAnswers}
          onChange={(e) => {
            const val =
              e.target.value === ""
                ? 0
                : Math.max(0, Math.floor(Number(e.target.value)));
            setNumAnswers(val);
          }}
          onBlur={() => {
            if (numAnswers < 1) setNumAnswers(1);
          }}
        />
        <button
          onClick={handleAskAI}
          disabled={loading || !category || numQuestions < 1 || numAnswers < 1}
        >
          Ask your AI friend
        </button>
      </div>
      {loading && (
        <div className="ai-loader">
          <span role="img" aria-label="robot">
            🤖
          </span>{" "}
          Thinking... Generating questions...
        </div>
      )}
      {error && <div className="ai-error">{error}</div>}
      {questions.length > 0 && (
        <div className="ai-questions">
          <h3>AI Generated Questions:</h3>
          <ul>
            {questions.map((q, idx) => (
              <li key={idx} className="ai-question-item">
                {q.question}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AIProfessor;
