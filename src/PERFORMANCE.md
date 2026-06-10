# Performance Decisions & Metrics

1. **OnPush Change Detection**: Configured both the product cards and the login form to use `ChangeDetectionStrategy.OnPush`. This limits rendering updates to explicit user inputs or async signal value changes, lowering the baseline CPU profile.
2. **Platform Context Filtering**: Wrapped browser globals inside explicit `isPlatformBrowser` checks, enabling seamless operation under Node.js Server-Side Rendering (SSR).
3. **Debounced Action Streaming**: Bound your text inputs to `debounceTime(400)` and `distinctUntilChanged()`. This prevents the application from making rapid API requests on every single keystroke.
4. **Lazy-Loaded Application Module Architecture**: Leveraged nested route routing configurations to load your admin and shop layouts dynamically on demand, keeping your initial chunk payloads as light as possible.
5. **Pure Data Transformation Pipes**: Utilized structural pure pipes for real-time cost calculation summaries which optimize memory cycles by recalculating strictly when the reference identities break.