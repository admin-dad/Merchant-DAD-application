import Link from 'next/link'
import { ArrowUpRight, CalendarDays, FileText, LifeBuoy } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { DEFAULT_POLICIES, POLICY_SLUGS, type LegalPolicy, type PolicySlug } from '@/lib/legal-policies'
import {
  PageShell,
  PageHero,
  Highlight,
  Section,
  FadeUp,
  Stagger,
  StaggerItem,
  CtaBand,
  BecomePartnerButton,
  SecondaryButton,
  DISPLAY,
} from '@/components/site/ui'

/** Highlight the last word of the title, like the other site heroes. */
function HeroTitle({ title }: { title: string }) {
  const words = title.trim().split(/\s+/)
  if (words.length < 2) return <Highlight>{title}</Highlight>
  const last = words.pop()
  return <>{words.join(' ')} <Highlight>{last}</Highlight></>
}

export default async function LegalPolicyPage({ slug }: { slug: PolicySlug }) {
  const supabase = await createClient()
  const { data, error } = await supabase.from('legal_policies')
    .select('slug, title, description, sections, updated_at').eq('slug', slug).maybeSingle()
  if (error) console.error(`Could not load policy ${slug}:`, error.message)
  // Keep the existing policies available before the SQL migration is installed.
  const policy: LegalPolicy = data ?? DEFAULT_POLICIES[slug]

  const updated = policy.updated_at
    ? new Date(policy.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })
    : null
  const isMerchant = slug === 'merchant-agreement'

  const summary = (
    <div className="relative mx-auto w-full max-w-md">
      <div aria-hidden="true" className="absolute inset-8 rounded-full bg-[#7BC142]/25 blur-3xl" />
      <div className="relative grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-gradient-to-br from-[#3E7A1C] to-[#6BAF38] p-5 text-white shadow-xl shadow-[#3E7A1C]/25">
          <FileText size={20} />
          <p className="mt-3 text-4xl font-semibold" style={DISPLAY}>{policy.sections.length}</p>
          <p className="mt-1 text-xs text-white/80">Sections to review</p>
        </div>
        <div className="translate-y-6 rounded-3xl border border-[#0B2E7A]/10 bg-white p-5 text-[#0B2E7A] shadow-xl shadow-[#0B2E7A]/5">
          <CalendarDays size={20} className="text-[#1857D6]" />
          <p className="mt-3 text-lg font-semibold leading-snug" style={DISPLAY}>{updated ?? 'Current version'}</p>
          <p className="mt-1 text-xs text-[#0B2E7A]/60">Last updated</p>
        </div>
        <Link
          href="/contact"
          prefetch={false}
          className="group col-span-2 flex items-center justify-between rounded-3xl bg-gradient-to-br from-[#1857D6] to-[#4F8CFF] p-5 text-white shadow-xl shadow-[#1857D6]/25 transition-transform hover:-translate-y-0.5"
        >
          <span className="flex items-center gap-3">
            <LifeBuoy size={20} />
            <span className="text-sm font-semibold">Questions? Talk to our support team</span>
          </span>
          <ArrowUpRight size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  )

  return (
    <PageShell>
      <PageHero
        eyebrow="Legal & policies"
        title={<HeroTitle title={policy.title} />}
        desc={<span className="whitespace-pre-wrap">{policy.description}</span>}
        actions={
          <>
            {isMerchant && <BecomePartnerButton />}
            <SecondaryButton href="#policy-content">Read the {isMerchant ? 'agreement' : 'policy'}</SecondaryButton>
          </>
        }
        aside={summary}
      />

      <Section id="policy-content">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* ---------------- Sidebar ---------------- */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <FadeUp>
              <nav aria-label="Policy pages" className="rounded-3xl border border-[#0B2E7A]/10 bg-white p-4 shadow-sm">
                <p className="px-2 pb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#3E7A1C]">All policies</p>
                <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
                  {POLICY_SLUGS.map(item => (
                    <Link
                      key={item}
                      href={`/${item}`}
                      prefetch={false}
                      aria-current={item === slug ? 'page' : undefined}
                      className={`whitespace-nowrap rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors ${
                        item === slug
                          ? 'bg-[#3E7A1C] text-white shadow-md shadow-[#3E7A1C]/25'
                          : 'text-[#0B2E7A]/70 hover:bg-[#3E7A1C]/10 hover:text-[#0B2E7A]'
                      }`}
                    >
                      {DEFAULT_POLICIES[item].title}
                    </Link>
                  ))}
                </div>
              </nav>

              {policy.sections.length > 1 && (
                <nav aria-label="On this page" className="mt-4 hidden rounded-3xl border border-[#0B2E7A]/10 bg-white p-4 shadow-sm lg:block">
                  <p className="px-2 pb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#3E7A1C]">On this page</p>
                  <ol className="space-y-1">
                    {policy.sections.map((section, index) => (
                      <li key={index}>
                        <a
                          href={`#section-${index + 1}`}
                          className="block rounded-xl px-2 py-1.5 text-xs leading-snug text-[#0B2E7A]/65 transition-colors hover:bg-[#0B2E7A]/5 hover:text-[#0B2E7A]"
                        >
                          {section.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
            </FadeUp>
          </aside>

          {/* ---------------- Sections ---------------- */}
          <Stagger className="space-y-4 sm:space-y-5">
            {policy.sections.map((section, index) => (
              <StaggerItem key={index}>
                <section
                  id={`section-${index + 1}`}
                  className="group scroll-mt-24 rounded-2xl border border-[#0B2E7A]/10 bg-white p-5 shadow-sm transition-all duration-300 hover:border-[#3E7A1C]/30 hover:shadow-xl hover:shadow-[#0B2E7A]/5 sm:rounded-3xl sm:p-8"
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold transition-transform duration-300 group-hover:scale-110 sm:h-12 sm:w-12 sm:rounded-2xl ${
                        index % 2 ? 'bg-[#1857D6]/10 text-[#1857D6]' : 'bg-[#3E7A1C]/10 text-[#3E7A1C]'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <h2 className="break-words text-lg font-semibold leading-snug text-[#0B2E7A] sm:text-2xl" style={DISPLAY}>
                        {section.title}
                      </h2>
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-[#0B2E7A]/70 sm:text-base sm:leading-8">
                        {section.body}
                      </p>
                    </div>
                  </div>
                </section>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Section>

      {isMerchant ? (
        <CtaBand
          eyebrow="Join the network"
          title="Ready to become a merchant partner?"
          desc="One QR code, one dashboard, one wallet — approval in 24–48 hours."
          buttonLabel="Become a Merchant Partner"
        />
      ) : (
        <section className="px-5 pb-12 pt-6 sm:px-8 sm:pb-16 sm:pt-8">
          <FadeUp className="mx-auto max-w-7xl">
            <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#3E7A1C] via-[#4C8A22] to-[#6BAF38] px-6 py-10 shadow-2xl shadow-[#3E7A1C]/25 sm:px-12 sm:py-14">
              <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[40px] border-white/10" />
              <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <span className="inline-flex rounded-full bg-white/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white">Need help?</span>
                  <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-[2.6rem]" style={DISPLAY}>
                    Have a question about this policy?
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-white/85">Our support team is happy to walk you through it.</p>
                </div>
                <Link
                  href="/contact"
                  prefetch={false}
                  className="group inline-flex shrink-0 items-center justify-center gap-2.5 rounded-2xl bg-white px-8 py-4 text-sm font-semibold text-[#3E7A1C] shadow-xl shadow-black/10 transition-transform hover:-translate-y-0.5"
                >
                  Contact support
                  <ArrowUpRight size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </FadeUp>
        </section>
      )}
    </PageShell>
  )
}
