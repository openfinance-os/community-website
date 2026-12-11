/**
 * Platform TPPs call Open Finance APIs on behalf of their own business clients,
 * and the Nebras public API log names only the licensed TPP. This file records
 * the clients a platform has named in public, so the who-calls-whom explorer
 * can say who may sit behind its traffic. Each entry needs a public source; a
 * named client says nothing about how many of the platform's calls it makes.
 *
 * Logos are the marks each client serves on its own website (fetched
 * 11 Dec 2026). Single-colour marks were set to black so they read on the
 * white logo tile; nothing else was changed.
 */
export interface PlatformClient {
  name: string;
  /** What the announcement says the client uses the platform for. */
  what: string;
  /** Announcement date, ISO yyyy-mm-dd. */
  date: string;
  source: string;
  url: string;
  /** Logo under public/media/clients/, taken from the client's own website. */
  logo?: string;
}

export interface PlatformClients {
  /** TPP label as shown in the explorer. */
  tpp: string;
  clients: PlatformClient[];
  /** Named users whose announcement does not say they run on Open Finance APIs. */
  other?: { text: string; date: string; source: string; url: string }[];
  checked: string;
}

/** Keyed by explorer TPP id (slug of the label). */
export const PLATFORM_CLIENTS: Record<string, PlatformClients> = {
  'lean-tech': {
    tpp: 'Lean Tech',
    checked: '2026-12-11',
    clients: [
      {
        name: 'Ziina',
        logo: '/media/clients/ziina.svg',
        what: 'Payment app. The first live customer-initiated Open Finance payments in the UAE, from inside the Ziina app.',
        date: '2026-01-15',
        source: 'Wamda',
        url: 'https://www.wamda.com/2026/01/ziina-uae-execute-live-open-finance-payments-lean',
      },
      {
        name: 'Ziina',
        logo: '/media/clients/ziina.svg',
        what: 'One-tap Pay by Bank wallet top-ups: connect a bank once, then top up without a bank redirect.',
        date: '2026-06-26',
        source: 'Open Banking Expo',
        url: 'https://www.openbankingexpo.com/news/lean-and-ziina-launch-one-tap-pay-by-bank-experience-in-uae/',
      },
      {
        name: 'Rain',
        logo: '/media/clients/rain.svg',
        what: 'Crypto exchange. Customers fund their Rain wallets with Pay by Bank under the Open Finance framework.',
        date: '2026-05-14',
        source: 'Lean',
        url: 'https://www.leantech.me/uae/en/blog/rain-becomes-the-first-crypto-exchange-in-the-uae-to-go-live-with-pay-by-bank-under-the-open-finance-framework-powered-by-lean',
      },
      {
        name: 'MoneyHash',
        logo: '/media/clients/moneyhash.svg',
        what: 'Payment orchestration platform. Offers Lean bank payments to its UAE merchants, which are not named.',
        date: '2025-05-22',
        source: 'Lean',
        url: 'https://www2.leantech.me/blog/lean-and-moneyhash-partner-to-bring-instant-bank-payments-to-uae-merchants',
      },
    ],
    other: [
      {
        text: 'Lean also names e&, Careem, DAMAC and OKX among the firms it has enabled account-to-account payments for since 2022, without saying whether those run on Open Finance APIs.',
        date: '2026-05-07',
        source: 'Open Banking Expo',
        url: 'https://www.openbankingexpo.com/news/lean-technologies-scales-pay-by-bank-in-the-uae-as-open-finance-payments-go-live/',
      },
      {
        text: "e& money, e&'s wallet, tops up from customers' bank accounts with Lean Pay by Bank deposits, according to a Lean case study. It predates the UAE's first live Open Finance payment (January 2026) and does not mention the Open Finance framework, so it may run on Lean's earlier connections.",
        date: '2025-02-17',
        source: 'Lean case study',
        url: 'https://leantech.me/uae/en/blog/revolutionizing-the-way-e-and-money-users-make-payments-through-the-power-of-pay-by-bank',
      },
    ],
  },
};

/** One logo per client, in list order, for the logo row. */
export function clientLogos(b: PlatformClients): { name: string; logo: string }[] {
  const seen = new Set<string>();
  return b.clients.flatMap((c) =>
    c.logo && !seen.has(c.name) && seen.add(c.name) ? [{ name: c.name, logo: c.logo }] : []
  );
}
