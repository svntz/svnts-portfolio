import { Component } from 'react'

// Keeps one broken part from taking the whole page with it: without this, a
// device without WebGL or a failed download of the 3D files leaves a blank page.
export class Guard extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFail?.()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
