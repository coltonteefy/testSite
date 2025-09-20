const FAQ_ENTRIES = [
  {
    title: 'Do You Do Testing?',
    paragraphs: [
      "At Midway Grays, our goal is to keep prices fair without cutting corners on quality. While we don’t run in-house testing, we rely on manufacturer results and Certificates of Analysis (COAs) verified through Janoshik.",
      'We only work with vendors who have years of proven consistency and whose products have been spot-checked by independent labs. Whenever third-party blind testing is available, we use it to add another layer of reassurance.',
      'Think of us as the “middle man” who filters for reliability—making sure you get trusted products without unnecessary markups.',
    ],
  },
  {
    title: 'Why Are Your Prices So Low?',
    paragraphs: [
      'Simple—I keep my costs down and don’t mark things up just to pad margins. It’s just me running Midway Grays, no big overhead or fancy marketing.',
    ],
  },
];

const FaqSection = () => (
  <section id="faq" className="mt-12 flex flex-col gap-6">
    <div>
      <h2 className="text-3xl font-bold text-gray-800 sm:text-4xl">Frequently Asked Questions</h2>
      <p className="mt-2 text-gray-600">Answers to the topics we hear about the most.</p>
    </div>
    <div className="space-y-6">
      {FAQ_ENTRIES.map((faq) => (
        <article key={faq.title} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-800">{faq.title}</h3>
          <div className="mt-4 space-y-4 text-gray-600">
            {faq.paragraphs.map((paragraph, index) => (
              <p key={index} className="text-sm sm:text-base">
                {paragraph}
              </p>
            ))}
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default FaqSection;
