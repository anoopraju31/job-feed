// The Framer Motion features the Sheet animates with, in a module of their
// own so they load as a separate chunk, after the page is interactive
// (LazyMotion in ./index.tsx). Keeps them out of the first JavaScript the
// page runs (P1-S24: Lighthouse performance).
export { domAnimation as default } from "framer-motion";
