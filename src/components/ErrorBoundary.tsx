import { Component } from 'preact';
import type { ComponentChildren } from 'preact';

interface Props {
  children: ComponentChildren;
}

interface State {
  failed: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(): void {
    // Keep the page usable: fall back to a retry panel instead of a blank screen.
  }

  private reset = (): void => {
    this.setState({ failed: false });
  };

  render() {
    if (this.state.failed) {
      return (
        <div class="tp-card" role="alert">
          <p class="tp-card-title">This tool hit a snag.</p>
          <p class="tp-muted">
            Your text was not sent anywhere. Reload the tool to try again — your saved draft on
            this device should still be there.
          </p>
          <button type="button" class="tp-btn tp-btn-accent" onClick={this.reset}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
