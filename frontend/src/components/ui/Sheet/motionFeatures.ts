// The Framer Motion features the Sheet animates with, in a module of their
// own so they load as a separate chunk, after the page is interactive
// (LazyMotion in ./index.tsx). Keeps them out of the first JavaScript the
// page runs (P1-S24: Lighthouse performance). `domMax` rather than
// `domAnimation`: dragging the handle to close needs the drag feature.
export { domMax as default } from "framer-motion";
