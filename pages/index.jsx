import Head from 'next/head';
import Link from 'next/link';

import Layout from '../components/layout';
import Date from '../components/date';
import utilStyles from '../styles/utils.module.css';

const projectNames = {
  'halecoin': 'HaleCoin (winner of HackUCI 2018)',
  'mcts': 'Monte Carlo tree search',
  'poker': 'Estimation poker',
};

const resumeUrl = "/resume";

export default function Home() {

  return (
    <Layout home>
      <Head>
        <title>Personal Website</title>
      </Head>

      <section className={utilStyles.headingMd}>
        <p>
          I currently work as an AI platform engineer with <a href="https://www.woflow.com">Woflow</a>.
        </p>
        <p>
          My long-term goal is to work on interesting and impactful problems that reduce AI X-risk.
          I'm always open to discuss ideas and opportunities—my contact information is listed on
          my <a href={resumeUrl}>resume</a>.
        </p>
      </section>


      <section className={`${utilStyles.headingMd} ${utilStyles.padding1px}`}>
        <h2 className={utilStyles.headingLg}>My projects:</h2>
        <ul className={utilStyles.list}>
          {Object.entries(projectNames).map(( [key, title] ) => (
            <li className={utilStyles.listItem} key={key}>
              <Link href={`/projects/${key}`}>{title}</Link>
            </li>
          ))}
        </ul>
      </section>

    </Layout>
  );
}