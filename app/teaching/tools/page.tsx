import Link from 'next/link';

const tools = [
  {
    title: 'Textbook',
    group: 'Data Structures',
    description:
      'An interactive textbook on data structures and algorithm analysis in Java. Sixteen chapters with running code and data structures to work with.',
    href: '/textbook/index.html',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v14M12 6C10 4.5 7 4 3 4v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2z" />
      </svg>
    ),
  },
  {
    title: 'DS Gym',
    group: 'Data Structures',
    description:
      'Step-by-step Java practice for data structures and algorithms. Write code in the browser and see each step checked as you go.',
    href: '/ds-gym/index.html',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12" />
      </svg>
    ),
  },
  {
    title: 'DS Arena',
    group: 'Data Structures',
    description:
      'Data structures and algorithms problems in Java. Run your solution on examples, then submit it to a larger test set and see how it scales.',
    href: '/ds-arena/index.html',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l-4 3 4 3M16 9l4 3-4 3M14 5l-4 14" />
      </svg>
    ),
  },
  {
    title: 'Number Bases',
    group: 'Other Tools',
    description:
      'Explore binary, octal, hexadecimal, and other bases. Adjust digits at each position and see how they map to decimal values. Includes an interactive quiz.',
    href: '/teaching/tools/number-bases',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: 'Logic Gates',
    group: 'Other Tools',
    description:
      'Flip inputs on logic gates (AND, OR, NOT, NAND, NOR, XOR, XNOR) and watch outputs light up. Evaluate boolean expressions step by step and practice with a quiz.',
    href: '/teaching/tools/logic-gates',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h3m0 0v10m0-10a3 3 0 013-3h2a6 6 0 016 6v0a6 6 0 01-6 6h-2a3 3 0 01-3-3m13-3h3M7 10H4m3 4H4" />
      </svg>
    ),
  },
];

const groups = ['Data Structures', 'Other Tools'];

export default function TeachingTools() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Breadcrumb */}
      <nav className="mb-8 text-sm text-gray-500">
        <Link href="/teaching" className="hover:text-gray-900 transition-colors">Teaching</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-900">Tools</span>
      </nav>

      {/* Header */}
      <div className="mb-12">
        <h1 className="text-4xl font-light text-gray-900 mb-4">Teaching Tools</h1>
        <p className="text-xl text-gray-600 max-w-3xl">
          Interactive web apps designed to help students explore and practice core computer science concepts.
        </p>
      </div>

      {/* Tools, by group */}
      <div className="space-y-8">
        {groups.map((group) => (
          <section key={group} className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">{group}</h2>
            <div className={`grid grid-cols-1 gap-6 ${group === 'Data Structures' ? 'md:grid-cols-3' : 'sm:grid-cols-2'}`}>
              {tools.filter((tool) => tool.group === group).map((tool) => (
                <a
                  key={tool.href}
                  href={tool.href}
                  className="group bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg hover:border-gray-400 transition-all duration-200"
                >
                  <div className="text-gray-500 group-hover:text-gray-900 mb-4 transition-colors">
                    {tool.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{tool.title}</h3>
                  <p className="text-gray-600 text-sm">{tool.description}</p>
                  <span className="inline-block mt-4 text-sm text-gray-500 group-hover:text-gray-700 transition-colors">
                    Open tool →
                  </span>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
