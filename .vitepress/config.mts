import { defineConfig } from 'vitepress';
import { withMermaid } from 'vitepress-plugin-mermaid';

export default withMermaid(
  defineConfig({
    srcDir: 'roadmap',
    base: '/JCBD/',
    cleanUrls: true,
    appearance: true,
    lastUpdated: true,

    title: 'Java Backend Guide',
    description:
      'Modern Java 21+ & Spring Boot learning guide with architecture diagrams and clear guardrails.',

    head: [['meta', { name: 'theme-color', content: '#c2410c' }]],

    themeConfig: {
      search: {
        provider: 'local',
      },

      outline: {
        level: [2, 3],
        label: 'On this page',
      },

      nav: [
        { text: 'Overview', link: '/00-overview' },
        { text: 'Stages', link: '/01-core-java-and-memory' },
        { text: 'Topic Maps', link: '/topics/00-topics-index' },
        { text: 'What to Ignore', link: '/ignore-for-now' },
      ],

      sidebar: [
        {
          text: 'Introduction & Reference',
          items: [
            { text: 'Roadmap Overview', link: '/00-overview' },
            { text: 'Topic-by-Topic Index', link: '/topics/00-topics-index' },
            { text: 'What to Ignore for Now', link: '/ignore-for-now' },
          ],
        },
        {
          text: 'Stage 1: Core Java & Memory',
          collapsed: false,
          items: [
            { text: 'Deep Guide', link: '/01-core-java-and-memory' },
            { text: 'Topic Map', link: '/topics/01-core-java-topics' },
          ],
        },
        {
          text: 'Stage 2: Modern Java & Concurrency',
          collapsed: true,
          items: [
            { text: 'Deep Guide', link: '/02-modern-java-and-concurrency-basics' },
            { text: 'Topic Map', link: '/topics/02-modern-java-topics' },
          ],
        },
        {
          text: 'Stage 3: Maven, Docker & SQL/JDBC',
          collapsed: true,
          items: [
            { text: 'Deep Guide', link: '/03-maven-docker-dev-and-sql-jdbc' },
            { text: 'Topic Map', link: '/topics/03-infrastructure-topics' },
          ],
        },
        {
          text: 'Stage 4: Spring Boot & REST APIs',
          collapsed: true,
          items: [
            { text: 'Deep Guide', link: '/04-spring-boot-and-rest-apis' },
            { text: 'Topic Map', link: '/topics/04-spring-boot-topics' },
          ],
        },
        {
          text: 'Stage 5: JPA, Transactions & Flyway',
          collapsed: true,
          items: [
            { text: 'Deep Guide', link: '/05-jpa-transactions-and-flyway' },
            { text: 'Topic Map', link: '/topics/05-persistence-topics' },
          ],
        },
        {
          text: 'Stage 6: Security & Access Control',
          collapsed: true,
          items: [
            { text: 'Deep Guide', link: '/06-security-and-access-control' },
            { text: 'Topic Map', link: '/topics/06-security-topics' },
          ],
        },
        {
          text: 'Stage 7: Testing, Observability & Ops',
          collapsed: true,
          items: [
            { text: 'Deep Guide', link: '/07-testing-observability-and-shipping' },
            { text: 'Topic Map', link: '/topics/07-testing-ops-docker-topics' },
          ],
        },
        {
          text: 'Stage 8: Capstone & Scale Unlocks',
          collapsed: true,
          items: [
            { text: 'Deep Guide', link: '/08-capstone-and-scale-unlocks' },
            { text: 'Topic Map', link: '/topics/08-capstone-unlocks-topics' },
          ],
        },
      ],

      socialLinks: [{ icon: 'github', link: 'https://github.com/preritkrsingh/JCBD' }],

      footer: {
        message: 'Modern Java 21+ & Spring Boot Backend Guide',
        copyright: 'Built with VitePress',
      },
    },

    mermaid: {
      theme: 'neutral',
    },

    vite: {
      optimizeDeps: {
        include: ['mermaid'],
      },
      ssr: {
        noExternal: ['vitepress-plugin-mermaid', 'mermaid'],
      },
    },
  })
);
