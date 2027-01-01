import {
  textToHtml,
  type ActivityTerms,
  type ActivityType,
  type AiLanguage,
  type JobInput,
  type MailFolder,
  type MailMessageStatus,
} from "@appligator/shared";
import type { MailSuggestion } from "../db/schema.ts";
import type { DemoCalendar } from "./demoCalendar.ts";

export interface DemoMail {
  folder: MailFolder;
  status: MailMessageStatus;
  subject: string;
  from: string;
  to: string;
  sentAt: Date;
  body: string;
}

interface SuggestedDemoMail extends DemoMail {
  suggestion: Omit<MailSuggestion, "applicationId">;
}

export interface DemoActivity {
  type: ActivityType;
  occurredAt: Date;
  terms?: Partial<ActivityTerms>;
  appointmentAt?: Date;
  dueDate?: string;
  responseDeadline?: string;
  notes?: string;
  mail?: DemoMail;
}

export interface DemoJob extends Partial<JobInput> {
  company: string;
  position: string;
  tasks: string[];
  summary: string;
  addedAt: Date;
  isNew?: boolean;
  pinned?: boolean;
  activities?: DemoActivity[];
  hasUnviewedActivity?: boolean;
  suggestedMail?: SuggestedDemoMail;
}

interface DemoPhase {
  name: string;
  startedAt: Date;
  completedAt: Date | null;
  jobs: DemoJob[];
}

export const demoMailbox = "demo@example.com";

const euros = (min: number, max = min) =>
  ({ currency: "EUR", period: "year", min, max }) satisfies JobInput["salary"];

const fullTime = {
  employmentType: "fullTime",
  contractTerm: { kind: "permanent" },
  probationMonths: 6,
} satisfies Partial<JobInput>;

export function createDemoContent(
  language: AiLanguage,
  { dateIn, timeIn, timeBefore }: DemoCalendar,
): { phases: DemoPhase[]; unassignedMails: DemoMail[] } {
  const text = (de: string, en: string) => (language === "de" ? de : en);

  const applied = (daysAgo: number, terms?: Partial<ActivityTerms>): DemoActivity => ({
    type: "applicationSubmitted",
    occurredAt: timeBefore(daysAgo, "10:15"),
    terms,
  });
  const received = (daysAgo: number): DemoActivity => ({
    type: "receiptConfirmed",
    occurredAt: timeBefore(daysAgo, "14:30"),
  });
  const interview = (scheduledDaysAgo: number, heldDaysAgo: number, notes: string) =>
    [
      {
        type: "interviewScheduled",
        occurredAt: timeBefore(scheduledDaysAgo, "11:00"),
        appointmentAt: timeBefore(heldDaysAgo, "14:00"),
      },
      { type: "interviewHeld", occurredAt: timeBefore(heldDaysAgo, "15:00"), notes },
    ] satisfies DemoActivity[];
  const rejected = (daysAgo: number): DemoActivity => ({
    type: "rejectionReceived",
    occurredAt: timeBefore(daysAgo, "09:40"),
  });

  const activeJobs: DemoJob[] = [
    {
      company: "Nordlicht Software",
      position: "Senior Frontend Developer",
      link: "https://nordlicht-software.example/jobs/senior-frontend-developer",
      summary: text(
        "Nordlicht entwickelt Planungssoftware für Windparks. Gesucht wird eine erfahrene Person für das Frontend, die das Designsystem weiterentwickelt und das Team bei Architekturfragen berät.",
        "Nordlicht builds planning software for wind farms. They are looking for an experienced person for the frontend who develops the design system further and advises the team on architecture.",
      ),
      tasks: [
        text("Entwicklung mit React und TypeScript", "Development with React and TypeScript"),
        text("Ausbau des Designsystems", "Extending the design system"),
        text("Mentoring im Team", "Mentoring within the team"),
      ],
      ...fullTime,
      companyType: "midsize",
      employeeCount: 180,
      salary: euros(68_000, 80_000),
      bonuses: [text("Gewinnbeteiligung", "Profit sharing")],
      benefits: [
        text("Jobrad", "Job bike"),
        text("Betriebliche Altersvorsorge", "Company pension"),
      ],
      workModel: "hybrid",
      homeOfficePercentage: 60,
      workingHours: { hours: 38, period: "week" },
      locations: ["Hamburg"],
      commuteDistance: 12,
      commuteDuration: 30,
      vacationDays: 30,
      noticePeriod: { amount: 3, unit: "months", endOf: "month" },
      pinned: true,
      addedAt: timeBefore(41, "08:07"),
      activities: [
        applied(39, { salary: euros(78_000) }),
        received(39),
        ...interview(
          33,
          28,
          text(
            "Sehr angenehmes Gespräch, das Team arbeitet in Zweiwochen-Sprints.",
            "Very pleasant conversation, the team works in two-week sprints.",
          ),
        ),
        {
          type: "offerReceived",
          occurredAt: timeBefore(3, "16:10"),
          terms: { salary: euros(76_000), vacationDays: 31 },
          responseDeadline: dateIn(6),
        },
      ],
    },
    {
      company: "Kranich Mobility",
      position: "Full-Stack Developer",
      link: "https://kranich-mobility.example/karriere/full-stack",
      summary: text(
        "Kranich betreibt eine Buchungsplattform für Nachtzüge in Europa. Das fünfköpfige Team verantwortet die Buchungsstrecke vom Datenmodell bis zur Oberfläche.",
        "Kranich runs a booking platform for night trains in Europe. The team of five owns the booking flow from the data model to the interface.",
      ),
      tasks: [
        text("Weiterentwicklung der Buchungsstrecke", "Developing the booking flow further"),
        text("APIs mit Node.js und PostgreSQL", "APIs with Node.js and PostgreSQL"),
      ],
      ...fullTime,
      companyType: "startup",
      employeeCount: 45,
      salary: euros(62_000, 72_000),
      benefits: [text("Freie Bahnreisen", "Free train travel")],
      workModel: "remote",
      homeOfficePercentage: 100,
      workingHours: { hours: 40, period: "week" },
      locations: ["Berlin"],
      vacationDays: 30,
      addedAt: timeBefore(27, "08:14"),
      hasUnviewedActivity: true,
      activities: [
        applied(25, { salary: euros(70_000) }),
        ...interview(
          19,
          14,
          text("Erstes Kennenlernen mit der Teamleitung.", "First call with the team lead."),
        ),
        {
          type: "interviewScheduled",
          occurredAt: timeBefore(2, "09:25"),
          appointmentAt: timeIn(2, "10:30"),
          mail: {
            folder: "inbox",
            status: "autoAssigned",
            subject: text("Einladung zum zweiten Gespräch", "Invitation to the second interview"),
            from: "lena.brandt@kranich-mobility.example",
            to: demoMailbox,
            sentAt: timeBefore(2, "09:25"),
            body: text(
              "Hallo,\n\ndas erste Gespräch hat uns sehr gefallen. Gern möchten wir dich zu einem zweiten Gespräch mit dem Entwicklungsteam einladen. Den Termin findest du im Kalendereintrag.\n\nViele Grüße\nLena Brandt",
              "Hi,\n\nwe really enjoyed the first interview and would like to invite you to a second one with the development team. You can find the date in the calendar entry.\n\nBest regards\nLena Brandt",
            ),
          },
        },
      ],
    },
    {
      company: "Tideway Health",
      position: "Frontend Developer",
      summary: text(
        "Tideway entwickelt eine App, mit der Kliniken ihre Dienstpläne organisieren. Im Mittelpunkt stehen Barrierefreiheit und eine einfache Bedienung.",
        "Tideway develops an app that hospitals use to organize their shifts. The focus is on accessibility and ease of use.",
      ),
      tasks: [
        text("Barrierefreie Oberflächen mit Vue", "Accessible interfaces with Vue"),
        text("Enge Zusammenarbeit mit dem Designteam", "Close collaboration with the design team"),
      ],
      ...fullTime,
      companyType: "midsize",
      employeeCount: 120,
      salary: euros(58_000, 68_000),
      workModel: "hybrid",
      homeOfficePercentage: 50,
      locations: ["Bremen", "Hamburg"],
      vacationDays: 28,
      addedAt: timeBefore(20, "08:21"),
      activities: [
        applied(18),
        received(17),
        {
          type: "taskReceived",
          occurredAt: timeBefore(4, "13:05"),
          dueDate: dateIn(4),
          notes: text(
            "Kleine App zur Schichtplanung bauen, Aufwand etwa vier Stunden.",
            "Build a small app for planning shifts, takes about four hours.",
          ),
          mail: {
            folder: "inbox",
            status: "assigned",
            subject: text("Deine Probeaufgabe", "Your coding task"),
            from: "jobs@tideway-health.example",
            to: demoMailbox,
            sentAt: timeBefore(4, "13:05"),
            body: text(
              "Hallo,\n\nwie besprochen erhältst du heute deine Probeaufgabe: eine kleine App zur Schichtplanung. Melde dich gern bei Fragen.\n\nViele Grüße\nDas Team von Tideway",
              "Hi,\n\nas discussed, here is your coding task: a small app for planning shifts. Feel free to get in touch if you have any questions.\n\nBest regards\nThe Tideway team",
            ),
          },
        },
      ],
    },
    {
      company: "Mosaik Finance",
      position: "React Developer",
      link: "https://mosaik-finance.example/jobs/react-developer",
      summary: text(
        "Mosaik bietet kleinen Unternehmen eine einfache Buchhaltung. Das Frontend-Team baut die Berichte und Auswertungen neu auf.",
        "Mosaik offers simple bookkeeping for small companies. The frontend team is rebuilding the reports and analyses.",
      ),
      tasks: [text("Interaktive Berichte mit React", "Interactive reports with React")],
      ...fullTime,
      companyType: "startup",
      employeeCount: 60,
      salary: euros(60_000, 70_000),
      workModel: "hybrid",
      homeOfficePercentage: 40,
      locations: ["Hamburg"],
      vacationDays: 30,
      addedAt: timeBefore(13, "08:28"),
      activities: [applied(11, { salary: euros(68_000) }), received(10)],
      suggestedMail: {
        folder: "inbox",
        status: "pending",
        subject: text("Lernen wir uns kennen?", "Shall we get to know each other?"),
        from: "karriere@mosaik-finance.example",
        to: demoMailbox,
        sentAt: timeBefore(1, "08:50"),
        body: text(
          "Hallo,\n\nvielen Dank für deine Bewerbung als React Developer. Wir würden dich gern in einem Videogespräch kennenlernen und haben dafür nächste Woche einen Termin um 15 Uhr reserviert.\n\nViele Grüße\nJonas Keller",
          "Hi,\n\nthank you for applying as a React Developer. We would love to get to know you in a video call and have reserved a slot next week at 3 pm.\n\nBest regards\nJonas Keller",
        ),
        suggestion: {
          activityType: "interviewScheduled",
          appointmentAt: timeIn(7, "15:00").toISOString(),
          dueDate: null,
          responseDeadline: null,
        },
      },
    },
    {
      company: "Papierflieger Reisen",
      position: "Web Developer",
      summary: text(
        "Der Reiseveranstalter erneuert sein Buchungsportal und sucht Unterstützung für das dreiköpfige Webteam.",
        "The tour operator is renewing its booking portal and is looking for support for its web team of three.",
      ),
      tasks: [text("Neubau des Buchungsportals", "Rebuilding the booking portal")],
      companyType: "midsize",
      salary: euros(52_000, 60_000),
      employmentType: "fullTime",
      workModel: "onSite",
      locations: ["Lübeck"],
      commuteDistance: 65,
      commuteDuration: 55,
      addedAt: timeBefore(31, "08:35"),
      activities: [
        applied(30),
        {
          type: "statusInquired",
          occurredAt: timeBefore(9, "10:45"),
          mail: {
            folder: "sent",
            status: "assigned",
            subject: text("Stand meiner Bewerbung", "Status of my application"),
            from: demoMailbox,
            to: "team@papierflieger-reisen.example",
            sentAt: timeBefore(9, "10:45"),
            body: text(
              "Guten Tag,\n\nvor einigen Wochen habe ich mich als Web Developer beworben. Gibt es schon einen neuen Stand?\n\nViele Grüße",
              "Hello,\n\na few weeks ago I applied as a Web Developer. Is there any news yet?\n\nBest regards",
            ),
          },
        },
      ],
    },
    {
      company: "Blaubeer Labs",
      position: "UI Engineer",
      summary: text(
        "Blaubeer baut Lernspiele für Grundschulen. Die Stelle verbindet Gestaltung, Animation und Frontend-Entwicklung.",
        "Blaubeer makes educational games for primary schools. The role combines design, animation and frontend development.",
      ),
      tasks: [text("Animationen und Prototypen", "Animations and prototypes")],
      companyType: "startup",
      employeeCount: 14,
      employmentType: "partTime",
      workingHours: { hours: 32, period: "week" },
      workModel: "remote",
      locations: ["Köln"],
      addedAt: timeBefore(24, "08:42"),
      activities: [
        applied(23),
        {
          type: "applicationPaused",
          occurredAt: timeBefore(12, "15:20"),
          notes: text(
            "Budget wird erst im nächsten Quartal freigegeben.",
            "The budget will only be approved next quarter.",
          ),
        },
      ],
    },
    {
      company: "Hafenwerk Digital",
      position: "Frontend Engineer",
      summary: text(
        "Die Agentur entwickelt Webanwendungen für Logistikunternehmen im Hafen.",
        "The agency develops web applications for logistics companies in the port.",
      ),
      tasks: [text("Kundenprojekte mit Angular", "Client projects with Angular")],
      companyType: "midsize",
      salary: euros(55_000, 65_000),
      workModel: "hybrid",
      locations: ["Hamburg"],
      addedAt: timeBefore(40, "08:49"),
      activities: [
        applied(38),
        ...interview(
          32,
          26,
          text("Viele wechselnde Projekte, wenig Produktarbeit.", "Many changing projects."),
        ),
        rejected(20),
      ],
    },
    {
      company: "Fuchs & Feder Verlag",
      position: "JavaScript Developer",
      summary: text(
        "Der Verlag betreibt einen Onlineshop und eine Lese-App und baut beides intern weiter aus.",
        "The publisher runs an online shop and a reading app and develops both in-house.",
      ),
      tasks: [text("Betreuung von Onlineshop und App", "Maintaining the shop and the app")],
      companyType: "midsize",
      locations: ["Leipzig"],
      workModel: "remote",
      addedAt: timeBefore(36, "08:56"),
      activities: [applied(35), rejected(24)],
    },
    {
      company: "Lumen Energie",
      position: "Software Engineer Frontend",
      summary: text(
        "Lumen entwickelt ein Kundenportal, in dem Haushalte ihren Stromverbrauch verfolgen.",
        "Lumen develops a customer portal where households can track their power consumption.",
      ),
      tasks: [text("Dashboards für Verbrauchsdaten", "Dashboards for consumption data")],
      companyType: "corporation",
      employeeCount: 5_200,
      salary: euros(64_000, 74_000),
      workModel: "onSite",
      locations: ["Hannover"],
      addedAt: timeBefore(37, "08:03"),
      activities: [
        applied(36),
        ...interview(
          29,
          22,
          text("Fünf Tage Präsenz sind Pflicht.", "Five days a week on site are mandatory."),
        ),
        { type: "applicationWithdrawn", occurredAt: timeBefore(18, "12:00") },
      ],
    },
    {
      company: "Grünfeld Bio",
      position: "Web Developer",
      summary: text(
        "Der Biohändler sucht Verstärkung für seinen Lieferservice und die dazugehörige Website.",
        "The organic retailer is looking for support for its delivery service and website.",
      ),
      tasks: [text("Ausbau des Lieferservice", "Extending the delivery service")],
      companyType: "midsize",
      locations: ["Hamburg"],
      addedAt: timeBefore(43, "08:10"),
      activities: [applied(42), { type: "noResponse", occurredAt: timeBefore(7, "18:00") }],
    },
    {
      company: "Sternwarte Analytics",
      position: "Lead Frontend Developer",
      link: "https://sternwarte-analytics.example/jobs/lead-frontend",
      summary: text(
        "Sternwarte wertet Satellitendaten für die Landwirtschaft aus. Gesucht wird eine Leitung für das vierköpfige Frontend-Team, die weiterhin selbst entwickelt.",
        "Sternwarte analyzes satellite data for agriculture. They are looking for a lead for the frontend team of four who still writes code.",
      ),
      tasks: [
        text("Fachliche Leitung des Teams", "Technical lead of the team"),
        text("Kartenansichten mit WebGL", "Map views with WebGL"),
      ],
      ...fullTime,
      companyType: "midsize",
      employeeCount: 95,
      salary: euros(75_000, 90_000),
      benefits: [
        text("Sabbatical", "Sabbatical"),
        text("Deutschlandticket", "Public transport ticket"),
      ],
      workModel: "hybrid",
      homeOfficePercentage: 80,
      locations: ["Hamburg"],
      vacationDays: 32,
      applicationDeadline: dateIn(9),
      pinned: true,
      addedAt: timeBefore(5, "08:17"),
    },
    {
      company: "Kompass Learning",
      position: "Frontend Developer",
      link: "https://kompass-learning.example/careers/frontend",
      summary: text(
        "Kompass betreibt eine Plattform für berufliche Weiterbildung mit Videokursen und Übungen.",
        "Kompass runs a platform for professional training with video courses and exercises.",
      ),
      tasks: [text("Interaktive Übungen mit React", "Interactive exercises with React")],
      ...fullTime,
      companyType: "startup",
      employeeCount: 70,
      salary: euros(56_000, 66_000),
      workModel: "remote",
      locations: ["München"],
      vacationDays: 30,
      isNew: true,
      addedAt: timeBefore(1, "08:24"),
    },
    {
      company: "Stadtwerke Lindental",
      position: text("Webentwickler", "Web Developer"),
      summary: text(
        "Die Stadtwerke digitalisieren ihre Bürgerdienste und stellen dafür ein eigenes Entwicklungsteam auf.",
        "The public utility is digitalizing its services and setting up its own development team.",
      ),
      tasks: [text("Aufbau eines Bürgerportals", "Building a portal for citizens")],
      ...fullTime,
      companyType: "publicSector",
      employeeCount: 800,
      salary: euros(54_000, 63_000),
      workModel: "hybrid",
      homeOfficePercentage: 40,
      locations: ["Lindental"],
      applicationDeadline: dateIn(16),
      addedAt: timeBefore(6, "08:31"),
    },
    {
      company: "Wolkenbruch Cloud",
      position: "Senior TypeScript Engineer",
      summary: text(
        "Wolkenbruch bietet Hosting für kleine Teams und entwickelt dafür eine Verwaltungsoberfläche.",
        "Wolkenbruch offers hosting for small teams and develops the matching admin interface.",
      ),
      tasks: [text("Verwaltungsoberfläche und SDK", "Admin interface and SDK")],
      ...fullTime,
      companyType: "startup",
      salary: euros(70_000, 82_000),
      workModel: "remote",
      locations: ["Berlin"],
      addedAt: timeBefore(8, "08:38"),
    },
  ];

  const archivedJobs: DemoJob[] = [
    {
      company: "Quellcode Kollektiv",
      position: "Frontend Developer",
      summary: text(
        "Das Kollektiv entwickelt Websites für Vereine und Kulturprojekte.",
        "The collective develops websites for associations and cultural projects.",
      ),
      tasks: [text("Websites für Kulturprojekte", "Websites for cultural projects")],
      ...fullTime,
      companyType: "startup",
      salary: euros(50_000, 56_000),
      workModel: "hybrid",
      locations: ["Hamburg"],
      addedAt: timeBefore(470, "08:45"),
      activities: [
        applied(468),
        ...interview(461, 455, text("Tolle Atmosphäre.", "Great atmosphere.")),
        {
          type: "offerReceived",
          occurredAt: timeBefore(448, "11:30"),
          terms: { salary: euros(54_000) },
        },
        { type: "offerAccepted", occurredAt: timeBefore(444, "09:00") },
      ],
    },
    {
      company: "Brückenbau Medien",
      position: "Junior Frontend Developer",
      summary: text(
        "Die Agentur gestaltet digitale Ausstellungen für Museen.",
        "The agency designs digital exhibitions for museums.",
      ),
      tasks: [text("Interaktive Ausstellungen", "Interactive exhibitions")],
      locations: ["Berlin"],
      addedAt: timeBefore(485, "08:52"),
      activities: [
        applied(482),
        ...interview(475, 468, text("Kleines Team.", "Small team.")),
        { type: "offerReceived", occurredAt: timeBefore(458, "11:30") },
        { type: "offerDeclined", occurredAt: timeBefore(445, "09:00") },
      ],
    },
    {
      company: "Silberstreif Studios",
      position: "Web Developer",
      summary: text(
        "Das Studio entwickelt Spiele für den Browser.",
        "The studio develops browser games.",
      ),
      tasks: [text("Spiele für den Browser", "Browser games")],
      locations: ["Köln"],
      addedAt: timeBefore(490, "08:59"),
      activities: [applied(488), rejected(474)],
    },
    {
      company: "Morgentau Versand",
      position: "JavaScript Developer",
      summary: text(
        "Der Händler verschickt Pflanzen und betreibt einen eigenen Onlineshop.",
        "The retailer ships plants and runs its own online shop.",
      ),
      tasks: [text("Weiterentwicklung des Onlineshops", "Developing the online shop further")],
      locations: ["Hamburg"],
      addedAt: timeBefore(486, "08:06"),
      activities: [applied(484), { type: "noResponse", occurredAt: timeBefore(444, "09:00") }],
    },
  ];

  const unassignedMails: DemoMail[] = [
    {
      folder: "inbox",
      status: "pending",
      subject: text("Spannende Position in Hamburg", "Exciting position in Hamburg"),
      from: "marie.vogt@talentsuche.example",
      to: demoMailbox,
      sentAt: timeBefore(3, "11:35"),
      body: text(
        "Hallo,\n\nich bin auf dein Profil aufmerksam geworden und habe eine passende Stelle in Hamburg. Hast du diese Woche Zeit für ein kurzes Telefonat?\n\nViele Grüße\nMarie Vogt",
        "Hi,\n\nI came across your profile and have a matching position in Hamburg. Do you have time for a short call this week?\n\nBest regards\nMarie Vogt",
      ),
    },
    {
      folder: "inbox",
      status: "dismissed",
      subject: text("Dein wöchentlicher Newsletter", "Your weekly newsletter"),
      from: "newsletter@frontend-news.example",
      to: demoMailbox,
      sentAt: timeBefore(5, "07:00"),
      body: text(
        "Diese Woche: Neues aus der Welt der Webentwicklung.",
        "This week: news from the world of web development.",
      ),
    },
  ];

  return {
    phases: [
      {
        name: text("Der nächste Schritt", "The next step"),
        startedAt: timeBefore(45, "09:00"),
        completedAt: null,
        jobs: activeJobs,
      },
      {
        name: text("Mein erster Job", "My first job"),
        startedAt: timeBefore(495, "09:00"),
        completedAt: timeBefore(440, "18:00"),
        jobs: archivedJobs,
      },
    ],
    unassignedMails,
  };
}

export function demoDescription({ summary, tasks }: DemoJob, tasksTitle: string) {
  const items = tasks.map((task) => `<li>${textToHtml(task)}</li>`).join("");
  return `${textToHtml(summary)}<h2>${tasksTitle}</h2><ul>${items}</ul>`;
}
