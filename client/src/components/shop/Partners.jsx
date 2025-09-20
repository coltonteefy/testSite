const PARTNERS = [
  {
    name: 'Midwest Peptide',
    description: 'Tap to explore their newest research-grade releases.',
    href: 'https://midwestpeptide.com/',
    image: 'https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/midwest.png',
  },
  {
    name: 'Middleman Peptides',
    description: 'Browse their 99% purity lineup and seasonal deals.',
    href: 'https://middlemanpeptides.com/',
    image: 'https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/middleman.png',
  },
  {
    name: 'GG Peptides',
    description: 'Premium-grade research compounds with fast shipping.',
    href: 'https://ggpeptides.com/',
    image: 'https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/gg.png',
  },
  {
    name: 'Orbitrex Peptides',
    description: 'Trusted provider with rigorous quality control.',
    href: 'https://orbitrexpeptides.com/',
    image: 'https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/orbitrex.png',
  },
];

const Partners = () => (
  <section className="mt-4 mb-12 px-4 sm:px-8">
    <div className="rounded-3xl border border-gray-200 bg-white/80 p-6 shadow-lg backdrop-blur sm:p-8">
      <h2 className="text-2xl font-bold text-gray-800 sm:text-3xl">Didn't find what you were looking for?</h2>
      <p className="mt-2 text-gray-600">No worries! Go check out our friends for more great deals!</p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {PARTNERS.map((partner) => (
          <a
            key={partner.name}
            href={partner.href}
            target="_blank"
            rel="noopener"
            className="group overflow-hidden rounded-3xl border border-gray-200 bg-gray-50 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="grid grid-cols-1 items-stretch sm:grid-cols-5">
              <div className="flex flex-col justify-center space-y-3 bg-slate-900/85 p-6 text-white sm:col-span-2 sm:p-8">
                <span className="text-xs uppercase tracking-[0.35em] text-slate-300">Featured partner</span>
                <h3 className="text-2xl font-semibold">{partner.name}</h3>
                <p className="text-sm text-slate-200">{partner.description}</p>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary-blue">
                  Visit Site <span aria-hidden="true">→</span>
                </span>
              </div>
              <div
                className="aspect-[4/3] bg-cover bg-top sm:col-span-3 sm:aspect-auto"
                style={{ backgroundImage: `url(${partner.image})` }}
              />
            </div>
          </a>
        ))}
      </div>
    </div>
  </section>
);

export default Partners;
