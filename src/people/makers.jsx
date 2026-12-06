export const makerPhotos = {
  "p-fowler": {
    file: "martin-fowler",
    credit: "Webysther Nunes",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Webysther_20150414193208_-_Martin_Fowler.jpg",
  },
  "p-gray": {
    file: "jim-gray",
    credit: "Microsoft Research",
    license: "CC BY-SA 3.0 US",
    source:
      "https://commons.wikimedia.org/wiki/File:Jim_Gray_Computing_in_the_21st_Century_2006.jpg",
  },
  "p-torvalds": {
    file: "inv-linus-torvalds",
    credit: "Krd (photo), Von Sprat (crop)",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:LinuxCon_Europe_Linus_Torvalds_03_(cropped).jpg",
  },
  "p-beck": {
    file: "kent-beck",
    credit: "Improve It",
    license: "CC BY-SA 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Kent_Beck_no_Workshop_Mapping_XP.jpg",
  },
};

export const makerPatterns = [
  [/Amazon Web Services|\bAWS\b|Amazon/, "aws", "Amazon Web Services", true],
  [/Microsoft|ASP\.NET|SignalR/, "microsoft", "Microsoft", true],
  [/\.NET Foundation/, "dotnet", ".NET Foundation", true],
  [/Google/, "google", "Google", true],
  [/Meta\b/, "meta", "Meta", true],
  [/GitHub/, "github", "GitHub", true],
  [/GitLab/, "gitlab", "GitLab", true],
  [/Redis/, "redis", "Redis", true],
  [/Apache/, "apache", "Apache", true],
  [/HashiCorp/, "hashicorp", "HashiCorp", true],
  [/Cloudflare/, "cloudflare", "Cloudflare", true],
  [/CNCF|Cloud Native Computing Foundation/, "cncf", "CNCF", true],
  [/Red Hat/, "redhat", "Red Hat", true],
  [/Docker/, "docker", "Docker", true],
  [/\bF5\b/, "f5", "F5", true],
  [/Anthropic/, "anthropic", "Anthropic", true],
  [/Linux Foundation/, "linuxfoundation", "Linux Foundation", true],
  [/OpenJS/, "openjsfoundation", "OpenJS Foundation", true],
  [/Django/, "django", "Django", true],
  [/Stack Overflow/, "stackoverflow", "Stack Overflow", true],
  [/PostgreSQL Global/, "postgresql", "PostgreSQL", true],
  [/MinIO/, "minio", "MinIO", true],
  [/Citrix/, "citrix", "Citrix", true],
  [/VMware/, "vmware", "VMware", true],
  [/Broadcom/, "broadcom", "Broadcom", true],
  [/OpenID/, "openid", "OpenID Foundation", true],
  [/Temporal/, "temporal", "Temporal", true],
  [/OWASP/, "owasp", "OWASP", true],
  [/HAProxy/, "haproxy", "HAProxy", true],
  [/GraphQL Foundation/, "graphql", "GraphQL Foundation", true],
  [/Evan You/, "vuedotjs", "Vue", true],
  [/Rich Harris/, "svelte", "Svelte", true],
  [/Zoom/, "zoom", "Zoom", true],
  [/Atlassian/, "atlassian", "Atlassian", true],
  [/OpenAI/, "openai", "OpenAI", false],
  [/Oracle/, "oracle", "Oracle", false],
  [/IBM/, "ibm", "IBM", false],
  [/IETF/, "ietf", "IETF", false],
  [/NIST/, "nist", "NIST", false],
  [/Imperva/, "imperva", "Imperva", false],
  [/LaunchDarkly/, "launchdarkly", "LaunchDarkly", false],
  [/Gartner/, "gartner", "Gartner", false],
  [/Volosoft/, "volosoft", "Volosoft", false],
  [/Particular Software/, "particular", "Particular Software", false],
  [/Redgate/, "redgate", "Redgate", false],
  [/Anysphere/, "anysphere", "Anysphere", false],
  [/EPR/, "epr", "EPR", false],
  [/Linus Torvalds/, "p-torvalds", "Linus Torvalds", false],
  [/Sam Newman/, "p-newman", "Sam Newman", false],
  [/Eric Evans/, "p-evans", "Eric Evans", false],
  [/Jerome Saltzer/, "p-saltzer", "Jerome Saltzer", false],
  [/Martin Fowler/, "p-fowler", "Martin Fowler", false],
  [/Chris Richardson/, "p-richardson", "Chris Richardson", false],
  [/Jim Gray/, "p-gray", "Jim Gray", false],
  [/Jimmy Bogard/, "p-bogard", "Jimmy Bogard", false],
  [/Phil Karlton/, "p-karlton", "Phil Karlton", false],
  [/Extreme Programming|Kent Beck/, "p-beck", "Kent Beck", false],
  [/Alistair Cockburn/, "p-cockburn", "Alistair Cockburn", false],
  [/Andy Hunt/, "p-hunt", "Andy Hunt", false],
  [/Greg Young/, "p-young", "Greg Young", false],
  [/Hector Garcia-Molina/, "p-garcia-molina", "Hector Garcia-Molina", false],
  [/RepoDB/, "o-repodb", "RepoDB", false],
  [/Flyway/, "o-flyway", "Flyway", false],
];

export function findMakers(o, e = 3) {
  const i = [];
  for (const [r, l, c, d] of makerPatterns) {
    if (i.length >= e) {
      break;
    }
    if (r.test(o) && !i.some((m) => m.slug === l)) {
      i.push({
        slug: l,
        name: c,
        logo: d,
        photo: makerPhotos[l],
      });
    }
  }
  return i.sort((r, l) => +!!l.photo - +!!r.photo);
}

export const initials = (o) =>
  o
    .replace(/[^A-Za-z0-9 ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((e) => e[0])
    .join("")
    .toUpperCase() || o.slice(0, 2);

export const isPerson = (o) => o.slug.startsWith("p-");

export const INDUSTRY = {
  slug: "industry",
  name: "רעיון מקובל בתעשייה",
  logo: false,
};

export function makersFor(o, e = 3) {
  const i = findMakers(o ?? "", e);
  return i.length ? i : [INDUSTRY];
}

export const PersonAvatar = () => (
  <svg className="avatar" viewBox="0 0 64 64" aria-hidden>
    <defs>
      <linearGradient id="av-g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#2dd4bf" />
        <stop offset="1" stopColor="#8b5cf6" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" fill="url(#av-g)" />
    <circle cx="32" cy="25" r="11" fill="#fff" opacity="0.92" />
    <path d="M10 62c2-13 11-20 22-20s20 7 22 20z" fill="#fff" opacity="0.92" />
  </svg>
);

export const CompanyAvatar = () => (
  <svg className="avatar" viewBox="0 0 64 64" aria-hidden>
    <defs>
      <linearGradient id="in-g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#0ea5e9" />
        <stop offset="1" stopColor="#22c55e" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" fill="url(#in-g)" />
    <path
      d="M32 12a14 14 0 0 0-8 25.5V43h16v-5.5A14 14 0 0 0 32 12z"
      fill="#fff"
      opacity="0.95"
    />
    <rect
      x="25"
      y="46"
      width="14"
      height="4"
      rx="2"
      fill="#fff"
      opacity="0.95"
    />
    <rect
      x="27"
      y="52"
      width="10"
      height="3"
      rx="1.5"
      fill="#fff"
      opacity="0.95"
    />
    <circle cx="10" cy="14" r="3" fill="#fff" opacity="0.7" />
    <circle cx="54" cy="14" r="3" fill="#fff" opacity="0.7" />
    <circle cx="8" cy="40" r="3" fill="#fff" opacity="0.7" />
    <circle cx="56" cy="40" r="3" fill="#fff" opacity="0.7" />
  </svg>
);

export function LogoTile({ co }) {
  const e = !!co.photo || isPerson(co) || co.slug === INDUSTRY.slug;
  return (
    <span className={`logo-tile ${e ? "round" : ""}`} title={co.name}>
      {co.photo ? (
        <img
          className="face"
          src={`people/${co.photo.file}.jpg`}
          alt={co.name}
        />
      ) : co.logo ? (
        <img src={`company/${co.slug}.svg`} alt={co.name} />
      ) : isPerson(co) ? (
        <PersonAvatar />
      ) : co.slug === INDUSTRY.slug ? (
        <CompanyAvatar />
      ) : (
        <b aria-label={co.name}>{initials(co.name)}</b>
      )}
    </span>
  );
}

export function Logos({ list, big, named }) {
  return list.length ? (
    <span className={`logos ${big ? "big" : ""} ${named ? "named" : ""}`}>
      {list.map((r) =>
        named ? (
          <span className="maker-card" key={r.slug}>
            <LogoTile co={r} />
            <bdi
              className="maker-name"
              dir={/[A-Za-z]/.test(r.name) ? "ltr" : "rtl"}
            >
              {r.name}
            </bdi>
          </span>
        ) : (
          <LogoTile co={r} key={r.slug} />
        ),
      )}
    </span>
  ) : null;
}

export function PhotoCredits({ list }) {
  const e = list.filter((i) => i.photo);
  return e.length ? (
    <p className="photo-credit">
      {e.map((i) => (
        <span key={i.slug}>
          <bdi dir="ltr">{i.name}</bdi>: צילום{" "}
          <a href={i.photo.source} target="_blank" rel="noreferrer">
            <bdi dir="ltr">
              {i.photo.credit}
              {", "}
              {i.photo.license}
            </bdi>
          </a>
        </span>
      ))}
    </p>
  ) : null;
}
