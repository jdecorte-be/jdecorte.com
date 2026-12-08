export type Certification = {
	title: string;
	/** Badge image under /static/images/certifications */
	badge: string;
	/** Public Credly verification page */
	href: string;
	/** Badge's dominant color, used for the hover glow */
	glow: string;
};

export const certifications: Certification[] = [
	{
		title: "AWS Certified Solutions Architect – Associate",
		badge: "/static/images/certifications/aws-saa.avif",
		href: "https://www.credly.com/badges/2122a127-2df2-44c7-b42b-9ff89931f981",
		glow: "#3b4cf5",
	},
	{
		title:
			"RNCP Niveau 7 – Expert en Architecture Informatique – Architecture des systèmes d’information réseaux",
		badge: "/static/images/certifications/rncp7.avif",
		href: "https://www.credly.com/badges/a72b2eb2-1fb3-4c45-806f-d8e14ed27a05",
		glow: "#07a6cc",
	},
	{
		title: "AWS Certified Cloud Practitioner",
		badge: "/static/images/certifications/aws-ccp.avif",
		href: "https://www.credly.com/badges/f3998e09-1a8e-4672-8bc0-1cb2833f3f34",
		glow: "#64748b",
	},
];
