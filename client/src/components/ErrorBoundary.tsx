import { Component, type ErrorInfo, type ReactNode } from "react";
import { useI18n } from "@/contexts/I18nContext";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

// Shown when a page fails to render, or when a page's code cannot be loaded (for
// example a tab left open across a new release). Reloading fetches the current code.
// No error details are shown to the visitor; they go to the browser console only.
export function ErrorScreen() {
  const { t } = useI18n();
  return (
    <main id="main" className="flex min-h-screen items-center justify-center bg-white p-8">
      <div role="alert" className="w-full max-w-md text-center" dir="auto">
        <h1 className="mb-3 text-2xl font-bold text-gray-900">{t("error.title")}</h1>
        <p className="mb-6 text-gray-600">{t("error.body")}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-[#C41E3A] px-5 py-2 font-medium text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C41E3A]"
        >
          {t("error.reload")}
        </button>
      </div>
    </main>
  );
}

class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Page failed to render", error, info.componentStack);
  }

  render() {
    return this.state.hasError ? <ErrorScreen /> : this.props.children;
  }
}

export default ErrorBoundary;
