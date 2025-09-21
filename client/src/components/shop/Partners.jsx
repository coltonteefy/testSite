import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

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
		href: 'https://orbitrexpeptide.com/',
		image: 'https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/orbitrex.png',
	},
];

const Partners = () => {
	const settings = {
		dots: true,
		infinite: true,
		speed: 8000,
		slidesToShow: 2,
		slidesToScroll: 1,
		autoplay: true,
		autoplaySpeed: 0,
		cssEase: 'linear',
		pauseOnHover: false,
		pauseOnFocus: false,
		draggable: true,
		swipe: true,
		responsive: [
			{
				breakpoint: 768,
				settings: {
					slidesToShow: 1,
					slidesToScroll: 1,
				},
			},
		],
	};

	return (
		<section className="mt-4 mb-12">
			<div className="bg-white/80 p-6 shadow-lg backdrop-blur sm:p-8">
				<div className="px-4 sm:px-8">
					<h2 className="text-2xl font-bold text-gray-800 sm:text-3xl">
						Didn't find what you were looking for?
					</h2>
					<p className="mt-2 text-gray-600">
						No worries! Go check out our friends for more great deals!
					</p>
				</div>
				<div className="mt-6">
					<Slider {...settings}>
						{PARTNERS.map((partner) => (
							<div key={partner.name} className="px-2 h-full">
								<a
									href={partner.href}
									target="_blank"
									rel="noopener"
									className="group block overflow-hidden rounded-3xl border border-gray-200 bg-gray-50 shadow-sm transition hover:-translate-y-1 hover:shadow-lg h-[400px]"
								>
									<div className="grid grid-cols-1 h-full items-stretch sm:grid-cols-5">
										<div className="flex flex-col justify-center space-y-3 bg-slate-900/85 p-6 text-white sm:col-span-2 sm:p-8">
											<span className="text-xs uppercase tracking-[0.35em] text-slate-300">
												Featured partner
											</span>
											<h3 className="text-2xl font-semibold">
												{partner.name}
											</h3>
											<p className="text-sm text-slate-200">
												{partner.description}
											</p>
											<span className="inline-flex items-center gap-2 text-sm font-semibold text-primary-blue">
												Visit Site <span aria-hidden="true">→</span>
											</span>
										</div>
										<div
											className="h-full bg-cover bg-center sm:col-span-3"
											style={{
												backgroundImage: `url(${partner.image})`,
											}}
										/>
									</div>
								</a>
							</div>
						))}
					</Slider>
				</div>
			</div>
		</section>
	);
};

export default Partners;
