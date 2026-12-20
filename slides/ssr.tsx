import { renderToStaticMarkup } from 'react-dom/server';
import { Slide1, Slide2, Slide3 } from './Slides';
export function render(shot: string | null): string {
  return renderToStaticMarkup(<><Slide1 /><Slide2 /><Slide3 shot={shot} /></>);
}
