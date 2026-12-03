import { testimonials } from '../content/practice.js';

export default function ClientTestimonials() {
  return <>
    <h2>Ord från dem jag har mött.</h2>
    <p>Personliga erfarenheter från tidigare klienter.</p>
    {testimonials.map((person, index) => <details className="reading-details" key={person.name} open={index === 0}>
      <summary>{person.name} · {person.date}</summary>
      <figure className="client-quote">
        <blockquote>{person.text}</blockquote>
        <figcaption>— {person.name}, hypnoterapi och coaching<br /><time dateTime={person.dateTime}>{person.date}</time></figcaption>
      </figure>
    </details>)}
  </>;
}
