/**
 * Seed all Firestore collections with website content from locales + lib/data.
 * Usage:
 *   npm run seed:firebase        — skip existing docs
 *   npm run seed:firebase:force  — overwrite existing docs
 *   npm run seed:dry             — preview only
 */
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const ALL_PERMISSIONS = [
  'users:all:view', 'users:all:create', 'users:all:update', 'users:all:delete',
  'roles:all:view', 'roles:all:update',
  'content:home:view', 'content:home:edit',
  'content:about:view', 'content:about:edit',
  'content:services:view', 'content:services:edit',
  'content:pricing:view', 'content:pricing:edit',
  'content:work:view', 'content:work:edit',
  'content:contact:view', 'content:contact:edit',
  'content:navigation:view', 'content:navigation:edit',
  'blog:all:view', 'blog:all:create', 'blog:all:update', 'blog:all:delete', 'blog:all:publish',
  'announcements:all:view', 'announcements:all:create', 'announcements:all:update', 'announcements:all:delete',
  'media:all:view', 'media:all:create', 'media:all:delete',
  'activity:all:view', 'activity:all:delete',
  'settings:all:view', 'settings:all:edit',
  'backup:all:view', 'backup:all:export',
]

const DEFAULT_ROLE_PERMISSIONS = {
  super_admin: ALL_PERMISSIONS,
  admin: ALL_PERMISSIONS.filter((p) => !p.startsWith('backup')),
  editor: [
    'blog:all:view', 'blog:all:create', 'blog:all:update',
    'content:home:view', 'content:home:edit',
    'content:about:view', 'content:about:edit',
    'content:services:view', 'content:services:edit',
    'content:pricing:view', 'content:pricing:edit',
    'content:work:view', 'content:work:edit',
    'content:contact:view', 'content:contact:edit',
    'content:navigation:view', 'content:navigation:edit',
    'media:all:view', 'media:all:create',
    'announcements:all:view', 'announcements:all:create', 'announcements:all:update',
  ],
  viewer: [
    'blog:all:view',
    'content:home:view', 'content:about:view', 'content:services:view',
    'content:pricing:view', 'content:work:view', 'content:contact:view',
    'content:navigation:view',
    'media:all:view',
    'announcements:all:view',
    'activity:all:view',
  ],
}

function loadEnv() {
  const envPath = resolve(root, '.env.local')
  const text = readFileSync(envPath, 'utf8')
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq)
    let val = trimmed.slice(eq + 1)
    if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
      val = val.slice(1, -1)
    }
    if (!process.env[key]) process.env[key] = val
  }
}

function initFirebase() {
  if (getApps().length > 0) return { db: getFirestore(), auth: getAuth() }
  const saJson = process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT_JSON
  if (!saJson) {
    throw new Error('FIREBASE_ADMIN_SERVICE_ACCOUNT_JSON missing in .env.local')
  }
  const app = initializeApp({ credential: cert(JSON.parse(saJson)) })
  return { db: getFirestore(app), auth: getAuth(app) }
}

function loadLocales() {
  const en = JSON.parse(readFileSync(resolve(root, 'locales/en.json'), 'utf8'))
  const ar = JSON.parse(readFileSync(resolve(root, 'locales/ar.json'), 'utf8'))
  return { en, ar }
}

function buildSeedData(en, ar) {
  const heroHeadingEN = `${en.hero.titleRest} ${en.hero.titleAccent}.`.trim()
  const heroHeadingAR = `${ar.hero.titleRest} ${ar.hero.titleAccent}.`.trim()

  return {
    home: {
      hero: {
        headingEN:        heroHeadingEN,
        headingAR:        heroHeadingAR,
        accentWordEN:     en.hero.titleAccent,
        accentWordAR:     ar.hero.titleAccent,
        subheadingEN:     en.hero.subtitle,
        subheadingAR:     ar.hero.subtitle,
        primaryCtaEN:     en.nav.getStarted,
        primaryCtaAR:     ar.nav.getStarted,
        primaryCtaHref:   '/contact',
        secondaryCtaEN:   en.cta.seeOurWork,
        secondaryCtaAR:   ar.cta.seeOurWork,
        secondaryCtaHref: '/work',
        stats: [
          { value: '200', suffix: '+', labelEN: 'Projects Launched',  labelAR: 'مشروع منجز' },
          { value: '18',  suffix: '',  labelEN: 'Specialists',        labelAR: 'متخصص' },
          { value: 'MENA',suffix: '',  labelEN: 'Regional Expertise', labelAR: 'خبرة إقليمية' },
        ],
      },
      services: {
        headingEN:    `${en.services.sectionTitleAccent} ${en.services.sectionTitleRest}`,
        headingAR:    `${ar.services.sectionTitleAccent} ${ar.services.sectionTitleRest}`,
        accentWordEN: en.services.sectionTitleAccent,
        accentWordAR: ar.services.sectionTitleAccent,
        items: [
          {
            id: 'marketing', iconColor: '#FEF3C7',
            titleEN: en.services.marketing.title, titleAR: ar.services.marketing.title,
            descriptionEN: en.services.marketing.description, descriptionAR: ar.services.marketing.description,
            href: '/services/marketing-media-buying',
          },
          {
            id: 'brand', iconColor: '#DCFCE7',
            titleEN: en.services.brand.title, titleAR: ar.services.brand.title,
            descriptionEN: en.services.brand.description, descriptionAR: ar.services.brand.description,
            href: '/services/brand-identity',
          },
          {
            id: 'motion', iconColor: '#EDE9FE',
            titleEN: en.services.motion.title, titleAR: ar.services.motion.title,
            descriptionEN: en.services.motion.description, descriptionAR: ar.services.motion.description,
            href: '/services/motion-graphics',
          },
          {
            id: 'web', iconColor: '#FECACA',
            titleEN: en.services.web.title, titleAR: ar.services.web.title,
            descriptionEN: en.services.web.description, descriptionAR: ar.services.web.description,
            href: '/services/web-development',
          },
        ],
      },
      process: {
        headingEN:    `${en.process.titleAccent} ${en.process.titleRest}`,
        headingAR:    `${ar.process.titleAccent} ${ar.process.titleRest}`,
        accentWordEN: en.process.titleAccent,
        accentWordAR: ar.process.titleAccent,
        steps: ['step1', 'step2', 'step3', 'step4'].map((key, i) => ({
          number: String(i + 1).padStart(2, '0'),
          titleEN: en.process[key].title,
          titleAR: ar.process[key].title,
          descriptionEN: en.process[key].description,
          descriptionAR: ar.process[key].description,
        })),
      },
      testimonials: {
        headingEN:    `${en.testimonials.titleAccent} ${en.testimonials.titleRest}`,
        headingAR:    `${ar.testimonials.titleAccent} ${ar.testimonials.titleRest}`,
        accentWordEN: en.testimonials.titleAccent,
        accentWordAR: ar.testimonials.titleAccent,
        items: ['t1', 't2', 't3'].map((key, i) => ({
          id: `t${i + 1}`,
          nameEN: en.testimonials[key].name,
          nameAR: ar.testimonials[key].name,
          roleEN: en.testimonials[key].role,
          roleAR: ar.testimonials[key].role,
          quoteEN: en.testimonials[key].quote,
          quoteAR: ar.testimonials[key].quote,
          stars: 5,
          avatarUrl: '',
        })),
      },
      cta: {
        headingEN:    en.cta.bannerTitle,
        headingAR:    ar.cta.bannerTitle,
        accentWordEN: en.hero.titleAccent,
        accentWordAR: ar.hero.titleAccent,
        buttonEN:     en.cta.contactUs,
        buttonAR:     ar.cta.contactUs,
        buttonHref:   '/contact',
      },
      metaTitleEN: 'Worth Agency — Digital Marketing & Creative',
      metaTitleAR: 'وكالة وورث — تسويق رقمي وإبداع',
      metaDescEN:  en.hero.subtitle,
      metaDescAR:  ar.hero.subtitle,
      ogImageUrl:  '',
    },

    about: {
      heroTitleEN:      en.about.pageTitle,
      heroTitleAR:      ar.about.pageTitle,
      heroAccentWordEN: en.about.teaserTitleAccent,
      heroAccentWordAR: ar.about.teaserTitleAccent,
      heroSubtitleEN:   en.about.teaserText,
      heroSubtitleAR:   ar.about.teaserText,
      whoWeAreTitleEN:  en.about.whoWeAreTitle,
      whoWeAreTitleAR:  ar.about.whoWeAreTitle,
      whoWeAreTextEN:   en.about.whoWeAreText,
      whoWeAreTextAR:   ar.about.whoWeAreText,
      philosophyTitleEN: en.about.philosophyTitle,
      philosophyTitleAR: ar.about.philosophyTitle,
      philosophyTextEN:  en.about.philosophyText,
      philosophyTextAR:  ar.about.philosophyText,
      metaTitleEN: en.about.pageTitle,
      metaTitleAR: ar.about.pageTitle,
      metaDescEN:  en.about.teaserText,
      metaDescAR:  ar.about.teaserText,
      ogImageUrl:  '',
    },

    services: {
      heroTitleEN:      en.nav.services,
      heroTitleAR:      ar.nav.services,
      heroAccentWordEN: en.nav.services,
      heroAccentWordAR: ar.nav.services,
      heroSubtitleEN:   en.services.sectionSubtitle,
      heroSubtitleAR:   ar.services.sectionSubtitle,
      metaTitleEN: 'Our Services — Worth Agency',
      metaTitleAR: 'خدماتنا — وكالة وورث',
      metaDescEN:  en.services.sectionSubtitle,
      metaDescAR:  ar.services.sectionSubtitle,
      ogImageUrl:  '',
    },

    pricing: {
      hero: {
        headingEN:    en.pricing.pageTitle,
        headingAR:    ar.pricing.pageTitle,
        accentWordEN: 'Pricing',
        accentWordAR: 'الأسعار',
        subheadingEN: en.pricing.subtitle,
        subheadingAR: ar.pricing.subtitle,
      },
      currencies: {
        EGP: { symbol: 'EGP', rate: 1, isDefault: true, isActive: true },
        USD: { symbol: '$', rate: 0.02, isDefault: false, isActive: true },
        SAR: { symbol: 'SR', rate: 0.077, isDefault: false, isActive: true },
      },
      packages: ['launch', 'growth', 'authority', 'partner'].map((id, i) => {
        const prices = { launch: 18000, growth: 42000, authority: 85000, partner: 12000 }
        const featuresEN = en.pricing[id].features
        const featuresAR = ar.pricing[id].features
        const excludedEN = featuresEN.filter((f) => f.toLowerCase().startsWith('no '))
        const includedEN = featuresEN.filter((f) => !f.toLowerCase().startsWith('no '))
        const excludedAR = featuresAR.filter((f) => f.includes('بدون'))
        const includedAR = featuresAR.filter((f) => !f.includes('بدون'))
        return {
          id,
          badgeEN: id === 'growth' ? en.pricing.mostPopular : '',
          badgeAR: id === 'growth' ? ar.pricing.mostPopular : '',
          nameEN: en.pricing[id].name,
          nameAR: ar.pricing[id].name,
          descriptionEN: en.pricing[id].description,
          descriptionAR: ar.pricing[id].description,
          basePrice: prices[id],
          billingEN: id === 'partner' ? en.pricing.perMonth : en.pricing.oneTime,
          billingAR: id === 'partner' ? ar.pricing.perMonth : ar.pricing.oneTime,
          deliveryEN: '',
          deliveryAR: '',
          featured: id === 'growth',
          isActive: true,
          order: i,
          featuresEN: includedEN,
          featuresAR: includedAR,
          excludedEN,
          excludedAR,
          ctaLabelEN: en.cta.getStarted,
          ctaLabelAR: ar.cta.getStarted,
          ctaHref: '/contact',
        }
      }),
      faq: ['faq1', 'faq2', 'faq3', 'faq4'].map((key, i) => ({
        id: `faq${i + 1}`,
        questionEN: en.pricing[key].q,
        questionAR: ar.pricing[key].q,
        answerEN: en.pricing[key].a,
        answerAR: ar.pricing[key].a,
      })),
      note: {
        EN: 'All prices are starting rates. Final quotes depend on project scope.',
        AR: 'جميع الأسعار أسعار مبدئية. تعتمد عروض الأسعار النهائية على نطاق المشروع.',
      },
      ctaHref: '/contact',
      metaTitleEN: en.pricing.pageTitle,
      metaTitleAR: ar.pricing.pageTitle,
      metaDescEN:  en.pricing.subtitle,
      metaDescAR:  ar.pricing.subtitle,
      ogImageUrl:  '',
    },

    work: {
      heroTitleEN:      en.work.pageTitle,
      heroTitleAR:      ar.work.pageTitle,
      heroAccentWordEN: 'Work',
      heroAccentWordAR: 'أعمالنا',
      heroSubtitleEN:   en.work.subtitle,
      heroSubtitleAR:   ar.work.subtitle,
      metaTitleEN: en.work.pageTitle,
      metaTitleAR: ar.work.pageTitle,
      metaDescEN:  en.work.subtitle,
      metaDescAR:  ar.work.subtitle,
      ogImageUrl:  '',
    },

    contact: {
      hero: {
        headingEN:    en.contact.pageTitle,
        headingAR:    ar.contact.pageTitle,
        accentWordEN: 'Contact',
        accentWordAR: 'تواصل',
        subheadingEN: en.contact.subtitle,
        subheadingAR: ar.contact.subtitle,
      },
      getInTouch: {
        headingEN:      en.contact.infoTitle,
        headingAR:      ar.contact.infoTitle,
        email:          en.contact.infoEmail,
        phone:          en.contact.infoPhone,
        addressEN:      en.contact.infoAddress,
        addressAR:      ar.contact.infoAddress,
        workingHoursEN: en.contact.officeHours,
        workingHoursAR: ar.contact.officeHours,
        mapEmbedUrl:
          'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3454.0!2d31.0!3d30.0!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzDCsDAwJzAwLjAiTiAzMcKwMDAnMDAuMCJF!5e0!3m2!1sen!2seg!4v1',
        mapDirectUrl: 'https://maps.google.com/?q=Smart+Village,Cairo,Egypt',
        mapLabelEN:   'Open in Maps',
        mapLabelAR:   'فتح في الخرائط',
        socials:      [],
      },
      formFields: {
        nameEN:    en.contact.formName,
        nameAR:    ar.contact.formName,
        emailEN:   en.contact.formEmail,
        emailAR:   ar.contact.formEmail,
        serviceEN: en.contact.formPackage,
        serviceAR: ar.contact.formPackage,
        messageEN: en.contact.formMessage,
        messageAR: ar.contact.formMessage,
        submitEN:  en.cta.submit,
        submitAR:  ar.cta.submit,
      },
      bookingUrl: '',
      seo: {
        metaTitleEN: en.contact.pageTitle,
        metaTitleAR: ar.contact.pageTitle,
        metaDescEN:  en.contact.subtitle,
        metaDescAR:  ar.contact.subtitle,
        ogImageUrl:  '',
      },
    },

    navigation: {
      items: [
        { labelEN: en.nav.home,     labelAR: ar.nav.home,     href: '/' },
        { labelEN: en.nav.about,    labelAR: ar.nav.about,    href: '/about' },
        { labelEN: en.nav.services, labelAR: ar.nav.services, href: '/services' },
        { labelEN: en.nav.work,     labelAR: ar.nav.work,     href: '/work' },
        { labelEN: en.nav.insights, labelAR: ar.nav.insights, href: '/insights' },
        { labelEN: en.nav.pricing,  labelAR: ar.nav.pricing,  href: '/pricing' },
        { labelEN: en.nav.contact,  labelAR: ar.nav.contact,  href: '/contact' },
      ],
      ctaLabelEN: en.nav.getStarted,
      ctaLabelAR: ar.nav.getStarted,
      ctaUrl:     '/contact',
    },

    settings: {
      siteNameEN:    'Worth Agency',
      siteNameAR:    'وكالة وورث',
      defaultLocale: 'ar',
      analyticsId:   'G-5VJWS4FXSB',
      metaDescEN:    en.hero.subtitle,
      metaDescAR:    ar.hero.subtitle,
      ogImageUrl:    '',
      contactEmail:  en.contact.infoEmail,
    },
  }
}

const SEED_BLOG = {
  meta: {
    slug:        'data-driven-marketing-2025',
    titleEN:     'Data-Driven Marketing in 2025',
    titleAR:     'التسويق القائم على البيانات في 2025',
    excerptEN:   'How AI and analytics are reshaping campaign strategy.',
    excerptAR:   'كيف يعيد الذكاء الاصطناعي والتحليلات تشكيل استراتيجية الحملات.',
    author:      'Worth Team',
    coverUrl:    '',
    tags:        ['marketing', 'analytics', 'strategy'],
    status:      'published',
    publishedAt: new Date().toISOString(),
    updatedAt:   new Date().toISOString(),
  },
  content: `## Introduction

Every great campaign starts with data, not guesses. At Worth, we built
our entire process around one question: what does the data actually say?

## The Strategy Framework

We begin by mapping the full customer journey across every touchpoint.
Understanding where prospects come from, what they respond to, and
where they drop off — this is the foundation of everything we do.

## Audience Segmentation

Before running a single ad, we spend significant time understanding
who we are talking to. Age, location, interests, online behaviour,
and purchasing intent all inform our targeting strategy.

## Continuous Optimisation

Marketing is not a set-it-and-forget-it discipline. We review
performance weekly, adjust audiences, pause underperforming creatives,
and double down on what works.

## Results That Matter

Data without creativity is just numbers. Creativity without data is
just guessing. Worth brings both together to deliver campaigns that
are measurable, scalable, and genuinely effective.
`,
}

async function checkExists(db, collection, docId) {
  const doc = await db.collection(collection).doc(docId).get()
  return doc.exists
}

async function seedDocument(db, collection, docId, data, label, { force, dryRun }) {
  const exists = await checkExists(db, collection, docId)
  if (exists && !force) {
    console.log(`  ⏭  ${label} — already exists, skipping`)
    return
  }
  const payload = { ...data, _seededAt: new Date().toISOString() }
  if (dryRun) {
    console.log(`  🔍  ${label} — would ${exists ? 'overwrite' : 'create'}`)
    return
  }
  await db.collection(collection).doc(docId).set(payload)
  console.log(`  ✅  ${label} — seeded`)
}

async function main() {
  const force = process.argv.includes('--force')
  const dryRun = process.env.DRY_RUN === 'true'

  loadEnv()
  const { en, ar } = loadLocales()
  const SEED_DATA = buildSeedData(en, ar)
  const { db, auth } = initFirebase()

  console.log('\n🌱 Worth Firebase Seeder')
  console.log(`   Mode: ${dryRun ? 'DRY RUN' : force ? 'FORCE (overwrites existing)' : 'SAFE (skips existing)'}`)
  console.log('')

  const opts = { force, dryRun }

  console.log('📄 Seeding content documents...')
  for (const [page, data] of Object.entries(SEED_DATA)) {
    await seedDocument(db, 'content', page, data, `content/${page}`, opts)
  }

  console.log('\n👥 Seeding roles...')
  const roles = [
    { id: 'super_admin', name: 'Super Admin', description: 'Full unrestricted access', permissions: ALL_PERMISSIONS, isSystem: true },
    { id: 'admin', name: 'Admin', description: 'Full content management access', permissions: DEFAULT_ROLE_PERMISSIONS.admin, isSystem: true },
    { id: 'editor', name: 'Editor', description: 'Content and blog editor', permissions: DEFAULT_ROLE_PERMISSIONS.editor, isSystem: false },
    { id: 'viewer', name: 'Viewer', description: 'Read-only access', permissions: DEFAULT_ROLE_PERMISSIONS.viewer, isSystem: false },
  ]
  for (const role of roles) {
    await seedDocument(db, 'roles', role.id, { ...role, updatedAt: new Date().toISOString() }, `roles/${role.id}`, opts)
  }

  console.log('\n📝 Seeding example blog post...')
  await seedDocument(db, 'blog_meta', SEED_BLOG.meta.slug, SEED_BLOG.meta, `blog_meta/${SEED_BLOG.meta.slug}`, opts)
  await seedDocument(
    db, 'blog_posts', SEED_BLOG.meta.slug,
    { content: SEED_BLOG.content, updatedAt: new Date().toISOString() },
    `blog_posts/${SEED_BLOG.meta.slug}`,
    opts
  )

  console.log('\n👤 Seeding team members...')
  const teamMembers = [
    {
      nameEN: 'Worth Team', nameAR: 'فريق وورث',
      roleEN: 'Founder & Creative Director', roleAR: 'المؤسس والمدير الإبداعي',
      bioEN: 'Leads creative vision and strategy across all client engagements.',
      bioAR: 'يقود الرؤية الإبداعية والاستراتيجية عبر جميع مشاركات العملاء.',
      photoUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&q=80',
      socialLinks: { linkedin: 'https://linkedin.com' },
      isActive: true, order: 0,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    },
  ]
  for (const [i, member] of teamMembers.entries()) {
    await seedDocument(db, 'team', `tm${i + 1}`, member, `team/tm${i + 1}`, opts)
  }

  console.log('\n🏢 Seeding brands...')
  const brands = ['Nile', 'Cairo Pay', 'Desert', 'Gulf', 'Pure Life', 'Stackly']
  for (const [i, name] of brands.entries()) {
    await seedDocument(db, 'brands', `brand${i + 1}`, {
      name,
      logoUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
      websiteUrl: '',
      order: i,
      isActive: true,
    }, `brands/brand${i + 1}`, opts)
  }

  console.log('\n💼 Seeding work projects...')
  const workProject = {
    titleEN: en.projects['nile-retail-rebrand'].title,
    titleAR: ar.projects['nile-retail-rebrand'].title,
    summaryEN: en.projects['nile-retail-rebrand'].results,
    summaryAR: ar.projects['nile-retail-rebrand'].results,
    thumbnailUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&q=80',
    tags: ['brand-identity'],
    industryEN: en.projects['nile-retail-rebrand'].industry,
    industryAR: ar.projects['nile-retail-rebrand'].industry,
    year: '2024',
    featured: true,
    isActive: true,
    order: 0,
    challengeEN: en.projects['nile-retail-rebrand'].challenge,
    challengeAR: ar.projects['nile-retail-rebrand'].challenge,
    solutionEN: en.projects['nile-retail-rebrand'].solution,
    solutionAR: ar.projects['nile-retail-rebrand'].solution,
    resultsEN: [en.projects['nile-retail-rebrand'].results],
    resultsAR: [ar.projects['nile-retail-rebrand'].results],
    gallery: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  await seedDocument(db, 'work_projects', 'nile-retail-rebrand', workProject, 'work_projects/nile-retail-rebrand', opts)

  const seedEmail = process.env.SEED_ADMIN_EMAIL
  const seedPassword = process.env.SEED_ADMIN_PASSWORD

  if (seedEmail && seedPassword) {
    console.log('\n👤 Seeding super admin user...')
    if (dryRun) {
      console.log(`  🔍  Would create/update admin user: ${seedEmail}`)
    } else {
      try {
        let uid
        try {
          const existing = await auth.getUserByEmail(seedEmail)
          uid = existing.uid
          console.log(`  ⏭  Firebase Auth user already exists (${uid})`)
        } catch {
          const created = await auth.createUser({
            email: seedEmail,
            password: seedPassword,
            displayName: 'Super Admin',
          })
          uid = created.uid
          console.log(`  ✅  Firebase Auth user created (${uid})`)
        }

        await db.collection('users').doc(uid).set({
          uid,
          email: seedEmail,
          displayName: 'Super Admin',
          photoURL: '',
          role: 'super_admin',
          customPermissions: [],
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lastLoginAt: '',
          _seededAt: new Date().toISOString(),
        }, { merge: true })

        console.log('  ✅  Firestore user document written')
      } catch (err) {
        console.error('  ❌  Failed to seed admin user:', err.message)
      }
    }
  } else {
    console.log('\n⚠️  Skipping admin user — set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env.local')
  }

  console.log('\n✅ Seeding complete!\n')
  if (!dryRun) {
    console.log('Next steps:')
    console.log('  1. Run: npm run dev')
    console.log('  2. Go to: http://localhost:3000/admin/login')
    console.log(`  3. Login with: ${seedEmail ?? 'your admin email'}\n`)
  }

  process.exit(0)
}

main().catch((err) => {
  console.error('\n❌ Seeder failed:', err.message)
  process.exit(1)
})
