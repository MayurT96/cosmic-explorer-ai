import { useApp } from '../context/AppContext.jsx';

/** Shows the Hindi text when the language is Hindi, otherwise the English text it wraps. */
export default function T({ children }) {
  const { tr } = useApp();
  return typeof children === 'string' ? tr(children) : children;
}
