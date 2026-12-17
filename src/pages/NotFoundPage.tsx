import { Link } from 'react-router';
import styled from 'styled-components';
import { Eyebrow, Heading2 } from '../components/shared/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';

const Section = styled.section`
  padding: 5.5rem 6vw 7rem;
  max-width: 900px;
  margin: 0 auto;

  a {
    font-weight: 700;
    text-decoration: underline;
  }

  @media (max-width: 760px) {
    padding: 4rem 1rem 5rem;
  }
`;

export function NotFoundPage() {
  usePageMeta('Page not found');

  return (
    <Section aria-labelledby="not-found-title">
      <Eyebrow $variant="orange">404</Eyebrow>
      <Heading2 id="not-found-title">This page doesn't exist.</Heading2>
      <p>
        <Link to="/">Back to the homepage</Link>
      </p>
    </Section>
  );
}
