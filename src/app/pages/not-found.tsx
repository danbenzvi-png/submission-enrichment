import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { AlertCircle } from "lucide-react";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div
      className="flex items-center justify-center"
      style={{
        minHeight: "100%",
        padding: "var(--spacing-4xl)",
      }}
    >
      <div
        className="flex flex-col items-center text-center"
        style={{
          maxWidth: "400px",
          gap: "var(--spacing-3xl)",
        }}
      >
        <AlertCircle
          style={{
            width: "48px",
            height: "48px",
            color: "var(--fg-quaternary)",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--spacing-md)",
          }}
        >
          <h1
            style={{
              fontSize: "var(--text-md)",
              fontWeight: 600,
              lineHeight: "var(--text-md)",
              color: "var(--text-primary)",
              margin: 0,
            }}
          >
            Page Not Found
          </h1>
          <p
            style={{
              fontSize: "var(--text-sm)",
              fontWeight: 400,
              lineHeight: "var(--text-sm)",
              color: "var(--text-tertiary)",
              margin: 0,
            }}
          >
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>
        <Button variant="ghost" onClick={() => navigate("/")}>
          Return to Home
        </Button>
      </div>
    </div>
  );
}