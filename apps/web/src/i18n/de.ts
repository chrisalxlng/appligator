import type { Translations } from "./en.ts";

export const de: Translations = {
  brand: {
    homeLink: "Appligator Startseite öffnen",
  },
  landing: {
    title: "Alle deine Bewerbungen an einem Ort",
    description:
      "Appligator begleitet dich von der Stellenanzeige bis zum Angebot. Sammle Stellen, halte Gespräche und Fristen fest und sieh jederzeit, was als Nächstes ansteht.",
    startDemo: "Demo ausprobieren",
    demoError: "Die Demo konnte nicht gestartet werden. Bitte versuche es erneut.",
    login: "Anmelden",
    screenshot: "Appligator mit einer Liste von Bewerbungen und ihrem Status",
    features: {
      title: "Was Appligator für dich übernimmt",
      capture: {
        title: "Stellen mit einem Klick speichern",
        description:
          "Die Browser-Erweiterung übernimmt Stellenanzeigen direkt von der Webseite. Deine KI trägt Gehalt, Standort, Benefits und mehr automatisch ein.",
      },
      steps: {
        title: "Wissen, was als Nächstes ansteht",
        description:
          "Jede Bewerbung hat ihren eigenen Verlauf. Anstehende Gespräche, Aufgaben und Fristen aller Bewerbungen siehst du auf einen Blick.",
      },
      emails: {
        title: "E-Mails, die sich selbst zuordnen",
        description:
          "Verbinde dein Postfach, und Antworten landen automatisch bei der passenden Bewerbung. In unklaren Fällen macht dir die KI einen Vorschlag.",
      },
      overview: {
        title: "Deine Jobsuche im Überblick",
        description:
          "Verfolge, aus wie vielen Bewerbungen Gespräche und Angebote geworden sind. Die Zusammenfassung lädst du als Bild herunter.",
      },
    },
    sample: {
      salary: "68.000 – 80.000 € / Jahr",
      vacation: "30 Urlaubstage",
      offerSubject: "Dein Angebot",
      interviewSubject: "Einladung zum Gespräch",
    },
    closing: {
      title: "Probier es einfach aus",
      description: "Die Demo enthält Beispieldaten und braucht keine Registrierung.",
    },
  },
  navigation: {
    label: "Hauptnavigation",
    skipToContent: "Zum Inhalt springen",
    home: "Home",
    jobs: "Stellen",
    applications: "Bewerbungen",
    activities: "Aktivitäten",
    emails: "E-Mails",
    settings: "Einstellungen",
    menu: "Menü",
    openMenu: "Menü öffnen",
    openMenuWithCount_one: "Menü öffnen, {{count}} E-Mail zu prüfen",
    openMenuWithCount_other: "Menü öffnen, {{count}} E-Mails zu prüfen",
  },
  common: {
    editHint: "– bearbeiten",
    openHint: "– öffnen",
    opensInNewTab: "(öffnet in neuem Tab)",
    close: "Schließen",
    moreActions: "Weitere Aktionen anzeigen",
    today: "Heute",
    yesterday: "Gestern",
    notSpecified: "Keine Angabe",
    newHint: "Noch nicht angesehen",
    new: "Neu",
    allStatuses: "Alle",
    pinned: "Angepinnt",
    unpinned: "Weitere",
    pin: "Anpinnen",
    unpin: "Lösen",
    pinError: "Die Änderung konnte nicht gespeichert werden. Bitte versuche es erneut.",
    toast: {
      pinned: "Angepinnt",
      unpinned: "Gelöst",
    },
    show: "Einblenden",
    hide: "Ausblenden",
    showPinned: "Angepinnte einblenden",
    hidePinned: "Angepinnte ausblenden",
    scrollToTop: "Nach oben scrollen",
    statusFilter: "Nach Status filtern",
  },
  unsavedChanges: {
    title: "Änderungen verwerfen?",
    description: "Deine Eingaben sind noch nicht gespeichert und gehen verloren.",
    confirm: "Verwerfen",
    cancel: "Abbrechen",
  },
  jobs: {
    add: "Hinzufügen",
    edit: "Bearbeiten",
    apply: "Bewerben",
    openApplication: "Bewerbung öffnen",
    status: {
      open: "Offen",
      applied: "Beworben",
    },
    loading: "Stellen werden geladen …",
    loadingJob: "Stelle wird geladen …",
    loadingMore: "Weitere Stellen werden geladen …",
    loadError: {
      title: "Stellen konnten nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    loadMoreError: {
      title: "Weitere Stellen konnten nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    emptyArchive: {
      title: "Keine Stellen",
      description: "Diese Bewerbungsphase enthält keine Stellen.",
    },
    empty: {
      title: "Noch keine Stellen",
      description: "Füge deine erste Stelle hinzu.",
    },
    notFound: {
      title: "Stelle nicht gefunden",
      description: "Diese Stelle gibt es nicht oder sie wurde gelöscht.",
      back: "Alle Stellen anzeigen",
    },
    detailLoadError: {
      title: "Stelle konnte nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    analysis: {
      analyzing: "KI analysiert die Stellenanzeige …",
      analyzingHint:
        "Leere Felder werden automatisch ausgefüllt. Du kannst währenddessen weiterarbeiten.",
      filled_one: "KI hat {{count}} Feld ausgefüllt",
      filled_other: "KI hat {{count}} Felder ausgefüllt",
      filledFields: "{{fields}}. Bitte prüfe die Angaben.",
      nothingFilled: "KI hat keine Felder ausgefüllt",
      nothingFilledHint:
        "Bereits ausgefüllte Felder werden nie überschrieben. Um sie neu ausfüllen zu lassen, lösche ihren Inhalt und füge die Stellenanzeige erneut ein.",
      failed: "KI konnte die Stellenanzeige nicht analysieren",
      retry: "Erneut versuchen",
      dismiss: "Ausblenden",
      errors: {
        notConfigured: "Richte zuerst einen KI-Zugang in den Einstellungen ein.",
        accessRejected:
          "Der Anbieter hat deinen KI-Zugang abgelehnt. Prüfe ihn in den Einstellungen.",
        rateLimited:
          "Dein Schlüssel hat sein Limit erreicht. Prüfe Guthaben und Limits beim Anbieter.",
        providerUnavailable:
          "Der Anbieter ist gerade nicht erreichbar. Bitte versuche es später erneut.",
        extractionFailed:
          "Die Antwort der KI konnte nicht verarbeitet werden. Bitte versuche es erneut.",
        failed: "Etwas ist schiefgelaufen. Bitte versuche es erneut.",
      },
    },
    toast: {
      added: "Stelle hinzugefügt",
      updated: "Stelle aktualisiert",
      deleted: "Stelle gelöscht",
    },
    delete: {
      action: "Löschen",
      title: "Stelle löschen?",
      description: "„{{position}}“ bei {{company}} wird endgültig gelöscht.",
      confirm: "Löschen",
      cancel: "Abbrechen",
      error: "Die Stelle konnte nicht gelöscht werden. Bitte versuche es erneut.",
    },
    properties: {
      status: "Status",
      applicationDeadline: "Bewerbungsfrist",
      application: "Bewerbung",
    },
    form: {
      addTitle: "Stelle hinzufügen",
      editTitle: "Stelle bearbeiten",
      add: "Hinzufügen",
      update: "Aktualisieren",
      saveError: "Die Stelle konnte nicht gespeichert werden. Bitte versuche es erneut.",
    },
  },
  applications: {
    apply: "Bewerben",
    newActivity: "Neue Aktivität",
    edit: "Bearbeiten",
    loading: "Bewerbungen werden geladen …",
    loadingApplication: "Bewerbung wird geladen …",
    loadingMore: "Weitere Bewerbungen werden geladen …",
    loadError: {
      title: "Bewerbungen konnten nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    loadMoreError: {
      title: "Weitere Bewerbungen konnten nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    emptyArchive: {
      title: "Keine Bewerbungen",
      description: "Diese Bewerbungsphase enthält keine Bewerbungen.",
    },
    empty: {
      title: "Noch keine Bewerbungen",
      description: "Bewirb dich auf eine deiner Stellen.",
    },
    notFound: {
      title: "Bewerbung nicht gefunden",
      description: "Diese Bewerbung gibt es nicht oder sie wurde gelöscht.",
      back: "Alle Bewerbungen anzeigen",
    },
    detailLoadError: {
      title: "Bewerbung konnte nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    status: {
      applied: "Beworben",
      interviewing: "Im Gespräch",
      offer: "Angebot",
      accepted: "Angenommen",
      declined: "Abgelehnt",
      rejected: "Absage",
      withdrawn: "Zurückgezogen",
      noResponse: "Keine Antwort",
      paused: "Pausiert",
    },
    properties: {
      status: "Status",
      appliedAt: "Beworben am",
      job: "Stelle",
    },
    form: {
      editTitle: "Bewerbung bearbeiten",
      update: "Aktualisieren",
      saveError: "Die Bewerbung konnte nicht gespeichert werden. Bitte versuche es erneut.",
    },
    applyForm: {
      title: "Bewerben",
      job: "Stelle",
      submit: "Bewerben",
    },
    picker: {
      title: "Stelle auswählen",
      search: "Stellen durchsuchen",
      searchPlaceholder: "Unternehmen oder Position",
      loading: "Stellen werden geladen …",
      noOpenJobs: {
        title: "Keine offenen Stellen",
        description: "Füge zuerst eine Stelle hinzu, um dich darauf zu bewerben.",
      },
      noMatches: "Keine offene Stelle passt zu „{{search}}“.",
      loadError: {
        title: "Stellen konnten nicht geladen werden",
        description: "Prüfe deine Verbindung und versuche es erneut.",
      },
    },
    toast: {
      added: "Bewerbung hinzugefügt",
      updated: "Bewerbung aktualisiert",
      deleted: "Bewerbung gelöscht",
    },
    delete: {
      action: "Löschen",
      title: "Bewerbung löschen?",
      description:
        "Deine Bewerbung auf „{{position}}“ bei {{company}} wird endgültig gelöscht. Die Stelle ist danach wieder offen.",
      confirm: "Löschen",
      cancel: "Abbrechen",
      error: "Die Bewerbung konnte nicht gelöscht werden. Bitte versuche es erneut.",
    },
  },
  activities: {
    automatic: "Automatisch erkannt",
    title: "Aktivitäten",
    add: "Aktivität hinzufügen",
    edit: "{{date}}: {{type}} bearbeiten",
    loading: "Aktivitäten werden geladen …",
    loadingMore: "Weitere Aktivitäten werden geladen …",
    loadMoreError: {
      title: "Weitere Aktivitäten konnten nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    loadError: {
      title: "Aktivitäten konnten nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    empty: "Noch keine Aktivitäten.",
    picker: {
      showMore: "Mehr anzeigen",
      showLess: "Weniger anzeigen",
    },
    types: {
      applicationSubmitted: {
        label: "Bewerbung eingereicht",
        description: "Du hast deine Bewerbung erfolgreich beim Unternehmen eingereicht.",
      },
      receiptConfirmed: {
        label: "Bewerbungseingang bestätigt",
        description: "Das Unternehmen hat den Erhalt deiner Unterlagen offiziell bestätigt.",
      },
      interviewScheduled: {
        label: "Gespräch terminiert",
        description: "Ein Termin für das Gespräch wurde vereinbart.",
      },
      interviewHeld: {
        label: "Gespräch durchgeführt",
        description: "Das Gespräch hat stattgefunden.",
      },
      taskReceived: {
        label: "Aufgabe erhalten",
        description: "Du hast eine Aufgabe erhalten.",
      },
      taskSubmitted: {
        label: "Aufgabe eingereicht",
        description: "Du hast deine ausgearbeitete Aufgabe übermittelt.",
      },
      documentsRequested: {
        label: "Dokumente angefordert",
        description: "Das Unternehmen hat weitere Unterlagen angefordert.",
      },
      documentsSubmitted: {
        label: "Dokumente eingereicht",
        description: "Du hast die geforderten Dokumente an das Unternehmen übermittelt.",
      },
      statusInquired: {
        label: "Status nachgefragt",
        description:
          "Du hast dich beim Unternehmen nach dem aktuellen Stand deiner Bewerbung erkundigt.",
      },
      offerReceived: {
        label: "Angebot erhalten",
        description: "Du hast ein konkretes Vertragsangebot vom Unternehmen erhalten.",
      },
      counterOfferSubmitted: {
        label: "Gegenangebot eingereicht",
        description:
          "Du hast Nachverhandlungen zu den Konditionen gestartet und wartest auf Rückmeldung.",
      },
      offerAccepted: {
        label: "Angebot angenommen",
        description: "Du hast das Angebot akzeptiert. Der Bewerbungsprozess wird beendet.",
      },
      offerDeclined: {
        label: "Angebot abgelehnt",
        description: "Du hast das Angebot abgelehnt. Der Bewerbungsprozess wird beendet.",
      },
      rejectionReceived: {
        label: "Absage erhalten",
        description:
          "Das Unternehmen hat sich gegen eine Zusammenarbeit entschieden. Der Bewerbungsprozess wird beendet.",
      },
      applicationWithdrawn: {
        label: "Bewerbung zurückgezogen",
        description: "Du hast deine Bewerbung von deiner Seite aus aktiv zurückgezogen.",
      },
      noResponse: {
        label: "Keine Antwort",
        description: "Es kam keine Antwort mehr. Der Bewerbungsprozess wird beendet.",
      },
      applicationPaused: {
        label: "Bewerbung pausiert",
        description: "Der Bewerbungsprozess wurde vorübergehend ausgesetzt.",
      },
      other: {
        label: "Sonstige Aktivität",
        description: "Ein sonstiges Ereignis ist im Bewerbungsverlauf eingetreten.",
      },
    },
    properties: {
      position: "Position",
      appointmentAt: "Termin",
      dueDate: "Abgabefrist",
      responseDeadline: "Rückmeldefrist",
    },
    form: {
      addTitle: "Aktivität hinzufügen",
      occurredAt: "Zeitpunkt",
      appointmentAt: "Termin",
      dueDate: "Abgabefrist",
      responseDeadline: "Rückmeldefrist",
      add: "Hinzufügen",
      update: "Aktualisieren",
      saveError: "Die Aktivität konnte nicht gespeichert werden. Bitte versuche es erneut.",
    },
    terms: {
      legend: "Konditionen",
      add: "Hinzufügen",
      addTitle: "Konditionen hinzufügen",
      editTitle: "Konditionen bearbeiten",
      remove: "Konditionen entfernen",
    },
    overview: {
      upcoming: "Anstehende Aktivitäten",
      recent: "Letzte Aktivitäten",
      filter: {
        label: "Nach Zeitraum filtern",
        upcoming: "Anstehend",
        past: "Vergangen",
      },
      empty: {
        upcoming: {
          title: "Keine anstehenden Aktivitäten",
          description: "Hier siehst du Termine, Fristen und nächste Schritte deiner Bewerbungen.",
        },
        past: {
          title: "Noch keine Aktivitäten",
          description: "Hier siehst du, was bei deinen Bewerbungen bereits passiert ist.",
        },
      },
      steps: {
        offer: "Rückmeldung: Angebot",
        upcomingInterview: "Termin: Gespräch",
        pastInterview: "Ergebnis: Gespräch",
        task: "Abgabe: Aufgabe",
        documents: "Abgabe: Dokumente",
      },
      showAll: "Alle anzeigen",
      noUpcoming: "Keine anstehenden Aktivitäten.",
      overdue: "Überfällig",
      noAppointment: "Ohne Termin",
      noDeadline: "Ohne Frist",
      dayFilter: "Nach Tag filtern",
      day: "{{date}}: {{count}} anstehend",
    },
    nextStep: {
      since: {
        today: "seit heute",
        yesterday: "seit gestern",
        date: "seit dem {{date}}",
      },
      offer: {
        title: "Offenes Angebot",
        undated:
          "Du hast {{since}} ein offenes Angebot vorliegen. Entscheide dich, ob du das Angebot annehmen möchtest.",
        due: "Du hast {{since}} ein offenes Angebot vorliegen. Entscheide dich bis zum {{date}}, ob du das Angebot annehmen möchtest.",
        overdue:
          "Die Rückmeldefrist für dein Angebot ist am {{date}} abgelaufen. Halte fest, wie du dich entschieden hast.",
        action: "Entscheidung hinzufügen",
      },
      upcomingInterview: {
        title: "Anstehendes Gespräch",
        undated: "Du hast ein Gespräch vereinbart, aber noch keinen Termin eingetragen.",
        due: "Dein Gespräch findet am {{date}} statt.",
        action: "Termin öffnen",
      },
      pastInterview: {
        title: "Wie lief dein Gespräch?",
        description:
          "Dein Gespräch war für den {{date}} geplant. Halte fest, was ihr besprochen habt.",
        action: "Durchgeführtes Gespräch hinzufügen",
      },
      task: {
        title: "Offene Aufgabe",
        undated: "Du hast eine Aufgabe erhalten, die du noch nicht eingereicht hast.",
        due: "Du hast eine Aufgabe erhalten. Reiche sie bis zum {{date}} ein.",
        overdue:
          "Die Abgabefrist für deine Aufgabe ist am {{date}} abgelaufen. Halte fest, ob du sie eingereicht hast.",
        action: "Eingereichte Aufgabe hinzufügen",
      },
      documents: {
        title: "Angeforderte Dokumente",
        description:
          "Das Unternehmen hat weitere Dokumente angefordert, die du noch nicht eingereicht hast.",
        action: "Eingereichte Dokumente hinzufügen",
      },
    },
    adopt: {
      hint_one: "{{count}} Wert aus Aktivitäten weicht von den Details ab",
      hint_other: "{{count}} Werte aus Aktivitäten weichen von den Details ab",
      action: "Werte übernehmen",
      title: "Werte übernehmen",
      description:
        "Wähle aus, welche Werte aus den Aktivitäten in die Details der Bewerbung übernommen werden.",
      becomes: "wird zu",
      submit: "Übernehmen",
      ignore: "Ignorieren",
      error: "Die Werte konnten nicht übernommen werden. Bitte versuche es erneut.",
      toast: "Werte übernommen",
    },
    toast: {
      added: "Aktivität hinzugefügt",
      updated: "Aktivität aktualisiert",
      deleted: "Aktivität gelöscht",
    },
    delete: {
      action: "Löschen",
      title: "Aktivität löschen?",
      description: "„{{type}}“ vom {{date}} wird endgültig gelöscht.",
      confirm: "Löschen",
      cancel: "Abbrechen",
      error: "Die Aktivität konnte nicht gelöscht werden. Bitte versuche es erneut.",
    },
  },
  attachments: {
    legend: "Anhänge",
    add: "Hinzufügen",
    addTitle: "Anhang hinzufügen",
    update: "Aktualisieren",
    remove: "{{title}} entfernen",
    uploading: "Wird hochgeladen …",
    dropHere: "Zum Anhängen hier ablegen",
    link: {
      kind: "Link",
      addTitle: "Link hinzufügen",
      editTitle: "Link bearbeiten",
      url: "Link",
      title: "Titel",
      errors: {
        urlInvalid: "Bitte gib einen gültigen Link an.",
        titleTooLong: "Dieser Titel ist zu lang. Bitte kürze ihn.",
      },
    },
    email: {
      kind: "E-Mail",
      addTitle: "E-Mail hinzufügen",
      editTitle: "E-Mail bearbeiten",
      import: "Aus Datei importieren",
      importFormat: "Unterstütztes Format: .eml",
      subject: "Betreff",
      from: "Absender",
      to: "Empfänger",
      sentAt: "Gesendet",
      body: "Text",
      thread: {
        show_one: "Frühere Nachricht anzeigen",
        show_other: "{{count}} frühere Nachrichten anzeigen",
        hide_one: "Frühere Nachricht ausblenden",
        hide_other: "Frühere Nachrichten ausblenden",
      },
      noSubject: "Kein Betreff",
      dropHere: ".eml-Datei zum Importieren hier ablegen",
    },
    file: {
      kind: "Datei",
      addTitle: "Datei hinzufügen",
      editTitle: "Datei bearbeiten",
      dropHere: "Datei hier ablegen",
      choose: "Datei auswählen",
      replace: "Andere Datei auswählen",
      title: "Titel",
    },
    errors: {
      tooMany: "Eine Aktivität kann höchstens {{count}} Anhänge haben.",
      tooLarge: "Dateien dürfen höchstens 10 MB groß sein.",
      limitReached: "Du hast die maximale Anzahl an Dateien erreicht.",
      uploadFailed: "Die Datei konnte nicht hochgeladen werden. Bitte versuche es erneut.",
      importFailed: "Die E-Mail konnte nicht importiert werden. Bitte prüfe die Datei.",
      emailTooLong: "Diese E-Mail ist zu lang, um importiert zu werden.",
      openFailed: "Die Datei konnte nicht geöffnet werden. Bitte versuche es erneut.",
      notAnEmail: "Bitte lege eine .eml-Datei ab.",
      fileRequired: "Bitte wähle eine Datei aus.",
      titleTooLong: "Dieser Titel ist zu lang. Bitte kürze ihn.",
    },
  },
  sections: {
    details: "Details",
    description: "Beschreibung",
  },
  details: {
    properties: {
      companySize: "Unternehmen",
      salary: "Gehalt",
      bonuses_one: "Bonus",
      bonuses_other: "Boni",
      benefits_one: "Benefit",
      benefits_other: "Benefits",
      employmentType: "Anstellungsart",
      workModel: "Arbeitsmodell",
      homeOffice: "Homeoffice",
      workingHours: "Arbeitszeit",
      locations_one: "Standort",
      locations_other: "Standorte",
      commute: "Arbeitsweg",
      vacationDays: "Urlaubstage",
      startDate: "Startdatum",
      contractTerm: "Befristung",
      probation: "Probezeit",
      noticePeriod: "Kündigungsfrist",
      notes: "Notizen",
    },
    companyType: {
      startup: "Startup",
      midsize: "Mittelstand",
      corporation: "Konzern",
      publicSector: "Öffentlicher Dienst",
    },
    employees_one: "ca. {{amount}} Mitarbeitende",
    employees_other: "ca. {{amount}} Mitarbeitende",
    workingHoursPerPeriod: {
      week: "{{hours}} h / Woche",
      month: "{{hours}} h / Monat",
    },
    workingHoursPeriod: {
      week: "Pro Woche",
      month: "Pro Monat",
    },
    contractTerm: {
      permanent: "Unbefristet",
      months_one: "Befristet auf {{count}} Monat",
      months_other: "Befristet auf {{count}} Monate",
      until: "Befristet bis {{date}}",
    },
    contractTermKind: {
      permanent: "Unbefristet",
      months: "Befristet (Dauer)",
      until: "Befristet (Enddatum)",
    },
    duration: {
      weeks_one: "{{count}} Woche",
      weeks_other: "{{count}} Wochen",
      months_one: "{{count}} Monat",
      months_other: "{{count}} Monate",
    },
    noticePeriodEndOf: {
      month: "{{duration}} zum Monatsende",
      quarter: "{{duration}} zum Quartalsende",
    },
    noticePeriodUnit: {
      weeks: "Wochen",
      months: "Monate",
    },
    noticePeriodEnd: {
      month: "Zum Monatsende",
      quarter: "Zum Quartalsende",
    },
    salaryPerPeriod: {
      year: "{{amount}} / Jahr",
      month: "{{amount}} / Monat",
      hour: "{{amount}} / Stunde",
    },
    salaryPeriod: {
      year: "Pro Jahr",
      month: "Pro Monat",
      hour: "Pro Stunde",
    },
    workModel: {
      onSite: "Vor Ort",
      hybrid: "Hybrid",
      remote: "Remote",
    },
    employmentType: {
      fullTime: "Vollzeit",
      partTime: "Teilzeit",
      workingStudent: "Werkstudent",
      internship: "Praktikum",
      freelance: "Freiberuflich",
    },
  },
  fields: {
    link: "Link",
    description: "Beschreibung",
    summary: "Zusammenfassung",
    company: "Unternehmen",
    position: "Position",
    salary: "Gehalt",
    currency: "Währung",
    salaryMin: "Gehalt von",
    salaryMax: "Gehalt bis",
    salaryTo: "bis",
    salaryPeriod: "Zeitraum",
    companySize: "Unternehmensgröße",
    companyType: "Unternehmenstyp",
    employeeCount: "Mitarbeitende",
    bonuses: "Boni",
    benefits: "Benefits",
    employmentType: "Anstellungsart",
    workModel: "Arbeitsmodell",
    homeOfficePercentage: "Homeoffice",
    workingHours: "Arbeitszeit",
    workingHoursPeriod: "Zeitraum der Arbeitszeit",
    locations: "Standorte",
    commute: "Arbeitsweg",
    commuteDistance: "Entfernung",
    commuteDuration: "Fahrzeit",
    vacationDays: "Urlaubstage",
    startDate: "Startdatum",
    contractTerm: "Befristung",
    contractTermMonths: "Dauer in Monaten",
    contractTermDate: "Enddatum",
    probationMonths: "Probezeit",
    noticePeriod: "Kündigungsfrist",
    noticePeriodAmount: "Dauer",
    noticePeriodUnit: "Einheit",
    noticePeriodEndOf: "Stichtag",
    noticePeriodWithoutEnd: "Jederzeit",
    notes: "Notizen",
    applicationDeadline: "Bewerbungsfrist",
    selectPlaceholder: "Bitte wählen",
    clear: "Eingabe entfernen",
    errors: {
      companyRequired: "Bitte gib ein Unternehmen an.",
      positionRequired: "Bitte gib eine Position an.",
      tooLong: "Dieser Text ist zu lang. Bitte kürze ihn.",
      linkInvalid: "Bitte gib einen gültigen Link an.",
      dateRequired: "Bitte gib einen Zeitpunkt an.",
      salaryIncomplete: "Bitte gib Währung, Betrag und Zeitraum an.",
      salaryRange: "Der Mindestbetrag darf den Höchstbetrag nicht übersteigen.",
      salaryTooHigh: "Dieser Betrag ist zu hoch.",
      contractTermMonthsRequired: "Bitte gib die Dauer an.",
      contractTermDateRequired: "Bitte gib das Enddatum an.",
      noticePeriodTooLong: "Diese Kündigungsfrist ist zu lang.",
      workingHoursNotPositive: "Bitte gib mehr als 0 Stunden an.",
      vacationDaysNotHalf: "Bitte gib ganze oder halbe Tage an.",
    },
  },
  textList: {
    add: "Hinzufügen",
    update: "Aktualisieren",
    location: {
      addTitle: "Standort hinzufügen",
      editTitle: "Standort bearbeiten",
      label: "Standort",
      remove: "{{item}} entfernen",
      required: "Bitte gib einen Standort an.",
      tooLong: "Dieser Standort ist zu lang. Bitte kürze ihn.",
    },
    bonus: {
      addTitle: "Bonus hinzufügen",
      editTitle: "Bonus bearbeiten",
      label: "Bonus",
      remove: "{{item}} entfernen",
      required: "Bitte gib einen Bonus an.",
      tooLong: "Dieser Bonus ist zu lang. Bitte kürze ihn.",
    },
    benefit: {
      addTitle: "Benefit hinzufügen",
      editTitle: "Benefit bearbeiten",
      label: "Benefit",
      remove: "{{item}} entfernen",
      required: "Bitte gib ein Benefit an.",
      tooLong: "Dieses Benefit ist zu lang. Bitte kürze es.",
    },
  },
  formatting: {
    bold: "Fett formatieren",
    italic: "Kursiv formatieren",
    heading: "Als Überschrift formatieren",
    bulletList: "Als Aufzählung formatieren",
    orderedList: "Als nummerierte Liste formatieren",
  },
  shortcuts: {
    submit: "Strg+Enter",
  },
  onboarding: {
    title: "Erste Schritte",
    dismiss: "Ausblenden",
    done: "(erledigt)",
    steps: {
      ai: {
        title: "KI-Zugang hinzufügen",
        description: "Optional: Die KI füllt die Details deiner Stellen für dich aus.",
      },
      job: {
        title: "Stelle hinzufügen",
        description: "Sammle Stellen, die dich interessieren.",
      },
      application: {
        title: "Bewerben",
        description: "Wähle eine Stelle und verfolge ab jetzt jeden Schritt.",
      },
      mail: {
        title: "Postfach-Zugang hinzufügen",
        description: "Optional: Ordne Antworten direkt deinen Bewerbungen zu.",
      },
    },
  },
  phases: {
    since: "seit {{date}}",
    activePhase: "Aktive Bewerbungsphase",
    archivedPhase: "Archivierte Bewerbungsphase",
    active: "Aktiv",
    name: "Name",
    jobCount_one: "{{count}} Stelle",
    jobCount_other: "{{count}} Stellen",
    applicationCount_one: "{{count}} Bewerbung",
    applicationCount_other: "{{count}} Bewerbungen",
    properties: {
      start: "Start",
      period: "Zeitraum",
      jobs: "Stellen",
      applications: "Bewerbungen",
    },
    loading: "Bewerbungsphasen werden geladen …",
    loadError: {
      title: "Bewerbungsphasen konnten nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    empty: {
      title: "Willkommen bei Appligator",
      description:
        "Starte deine Jobsuche mit einer Bewerbungsphase. Sie bündelt alle Stellen und Bewerbungen.",
    },
    picker: {
      open: "Bewerbungsphase auswählen, aktuell {{name}}",
      title: "Bewerbungsphase auswählen",
      search: "Bewerbungsphasen durchsuchen",
      searchPlaceholder: "Bewerbungsphasen durchsuchen …",
      noMatches: "Keine Bewerbungsphase passt zu „{{search}}“.",
      selected: "ausgewählt",
    },
    addTitle: "Bewerbungsphase hinzufügen",
    addSubmit: "Hinzufügen",
    edit: "Bearbeiten",
    editTitle: "Bewerbungsphase bearbeiten",
    editSubmit: "Aktualisieren",
    saveError: "Die Bewerbungsphase konnte nicht gespeichert werden. Bitte versuche es erneut.",
    toast: {
      added: "Bewerbungsphase hinzugefügt",
      updated: "Bewerbungsphase aktualisiert",
      completed: "Bewerbungsphase abgeschlossen",
    },
    complete: {
      action: "Abschließen",
      title: "Aktive Bewerbungsphase abschließen?",
      beforeNext:
        "Um eine neue Bewerbungsphase zu starten, wird deine aktuelle Phase „{{name}}“ abgeschlossen und archiviert.",
      archive: "Deine aktuelle Phase „{{name}}“ wird abgeschlossen und archiviert.",
      pendingApplications_one:
        "<strong>{{count}} noch ausstehende Bewerbung</strong> aus dieser Phase erhält dabei automatisch den Status „Keine Antwort“.",
      pendingApplications_other:
        "Alle <strong>{{count}} noch ausstehenden Bewerbungen</strong> aus dieser Phase erhalten dabei automatisch den Status „Keine Antwort“.",
      final: "Diese Aktion ist endgültig und kann nicht rückgängig gemacht werden.",
      confirm: "Abschließen",
      cancel: "Abbrechen",
      error: "Die Bewerbungsphase konnte nicht abgeschlossen werden. Bitte versuche es erneut.",
    },
  },
  overview: {
    title: "Übersicht",
    loading: "Übersicht wird geladen …",
    loadError: {
      title: "Übersicht konnte nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    empty: "Hier siehst du den Verlauf deiner Bewerbungen, sobald du dich beworben hast.",
    pending: "Ausstehend",
    from: "Von",
    to: "Nach",
    count: "Anzahl",
    download: "Zusammenfassung herunterladen",
    downloadError: "Die Zusammenfassung konnte nicht erstellt werden. Bitte versuche es erneut.",
  },
  account: {
    openMenu: "Konto-Menü von {{name}} öffnen",
    logout: "Abmelden",
  },
  demo: {
    label: "Demo",
    explain: "Demo-Modus erklären",
    title: "Willkommen in der Demo",
    introduction:
      "Hier kannst du Appligator mit Beispieldaten ausprobieren. Füge Stellen hinzu, bewirb dich und halte fest, wie es weitergeht.",
    points: {
      ownData: {
        title: "Deine Änderungen siehst nur du",
        description:
          "Nach dem Abmelden oder spätestens nach 24 Stunden werden sie gelöscht, und die Demo beginnt von vorn. Dateien landen in einem gemeinsamen Konto, lade daher keine persönlichen Dokumente hoch.",
      },
      restrictions: {
        title: "Einige Funktionen sind deaktiviert",
        description:
          "Ein KI-Zugang und ein eigenes E-Mail-Postfach lassen sich nur mit einem richtigen Konto verbinden. Die Beispieldaten zeigen dir, was damit möglich ist.",
      },
      limits: {
        title: "Die Anzahl der Einträge ist begrenzt",
        description:
          "Möglich sind bis zu {{jobs}} Stellen, {{activities}} Aktivitäten und {{phases}} Bewerbungsphasen.",
      },
    },
    start: "Demo erkunden",
    restricted: "Im Demo-Modus deaktiviert",
    restrictions: {
      aiAccess:
        "Mit einem eigenen KI-Zugang füllt Appligator Stellen automatisch aus und ordnet E-Mails deinen Bewerbungen zu.",
      mailAccount:
        "Dieses Postfach ist ein Beispiel. Normalerweise verbindest du hier dein eigenes, und Appligator ruft neue E-Mails automatisch ab.",
      jobAnalysis:
        "Mit einem eigenen KI-Zugang würde Appligator jetzt die leeren Felder anhand der Stellenanzeige ausfüllen.",
    },
    limitReached:
      "Du hast ein Limit des Demo-Modus erreicht. Lösche nicht mehr benötigte Einträge oder kürze deine Eingaben.",
  },
  ai: {
    title: "KI-Funktionen",
    description:
      "Verbinde deinen eigenen API-Schlüssel, um die KI-Funktionen von Appligator zu nutzen. Du behältst die volle Kontrolle über deine Daten, Modelle und Kosten. Dein Schlüssel wird sicher verschlüsselt gespeichert.",
    loading: "KI-Einstellungen werden geladen …",
    loadError: {
      title: "KI-Einstellungen konnten nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    access: {
      keepApiKey: "Gespeichert – leer lassen, um ihn zu behalten",
      add: "Hinzufügen",
      addTitle: "KI-Zugang hinzufügen",
      editTitle: "KI-Zugang bearbeiten",
      provider: "Anbieter",
      model: "Modell",
      apiKey: "Schlüssel",
      updated: "{{time}} aktualisiert",
      submitAdd: "Hinzufügen",
      submitUpdate: "Aktualisieren",
      modelsLoading: "Modelle werden geladen …",
      modelsLoadError: "Die Modelle konnten nicht geladen werden. Bitte versuche es später erneut.",
      errors: {
        providerRequired: "Bitte wähle einen Anbieter.",
        modelRequired: "Bitte wähle ein Modell.",
        apiKeyRequired: "Bitte gib den Schlüssel an.",
        apiKeyRequiredForProvider: "Bitte gib den Schlüssel für den neuen Anbieter an.",
        accessRejected:
          "Der Anbieter hat den Schlüssel oder das Modell abgelehnt. Bitte prüfe deine Angaben.",
        rateLimited:
          "Dein Schlüssel hat sein Limit erreicht. Prüfe Guthaben und Limits beim Anbieter.",
        providerUnavailable:
          "Der Anbieter ist gerade nicht erreichbar. Bitte versuche es später erneut.",
        saveFailed: "Der KI-Zugang konnte nicht gespeichert werden. Bitte versuche es erneut.",
      },
      delete: {
        action: "KI-Zugang löschen",
        title: "KI-Zugang löschen?",
        description:
          "Dein Schlüssel für {{provider}} wird endgültig gelöscht. KI-Funktionen sind danach nicht mehr verfügbar.",
        confirm: "Löschen",
        cancel: "Abbrechen",
        error: "Der KI-Zugang konnte nicht gelöscht werden. Bitte versuche es erneut.",
      },
      verify: {
        action: "Verbindung prüfen",
        errors: {
          apiKeyRequired:
            "Der gespeicherte Schlüssel ist nicht mehr nutzbar. Bitte gib ihn erneut an.",
          accessRejected:
            "Der Anbieter hat den Schlüssel oder das Modell abgelehnt. Bitte aktualisiere den KI-Zugang.",
          rateLimited:
            "Dein Schlüssel hat sein Limit erreicht. Prüfe Guthaben und Limits beim Anbieter.",
          providerUnavailable:
            "Der Anbieter ist gerade nicht erreichbar. Bitte versuche es später erneut.",
          verifyFailed: "Die Verbindung konnte nicht geprüft werden. Bitte versuche es erneut.",
        },
      },
    },
    language: {
      title: "KI-Sprache bearbeiten",
      label: "Sprache",
      description: "Bestimmt die Sprache, in der die KI Informationen für dich aufbereitet.",
      submit: "Aktualisieren",
      saveError: "Die KI-Sprache konnte nicht gespeichert werden. Bitte versuche es erneut.",
    },
    languageName: {
      de: "Deutsch",
      en: "Englisch",
    },
    toast: {
      added: "KI-Zugang hinzugefügt",
      updated: "KI-Zugang aktualisiert",
      deleted: "KI-Zugang gelöscht",
      verified: "Verbindung funktioniert",
      languageUpdated: "KI-Sprache aktualisiert",
    },
  },
  mail: {
    title: "E-Mail-Postfach",
    description:
      "Verbinde ein Postfach per IMAP, damit Appligator eingehende und gesendete E-Mails deinen Bewerbungen zuordnen kann. Dein Passwort wird sicher verschlüsselt gespeichert. Abgerufene E-Mails löscht Appligator nach 30 Tagen; in deinem Postfach und als Anhang von Aktivitäten bleiben sie erhalten.",
    loading: "E-Mail-Postfach wird geladen …",
    loadError: {
      title: "E-Mail-Postfach konnte nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    account: {
      add: "Hinzufügen",
      addTitle: "Postfach-Zugang hinzufügen",
      editTitle: "Postfach-Zugang bearbeiten",
      privacyHint:
        "Appligator kann alle E-Mails in diesem Postfach lesen, ändert darin aber nichts. Nutze daher am besten ein eigenes Postfach nur für Bewerbungen.",
      setupHint: {
        preset:
          "Aktiviere dafür IMAP in den Einstellungen von {{provider}} unter „POP3/IMAP Abruf“. Mit Zwei-Faktor-Authentifizierung brauchst du ein anwendungsspezifisches Passwort.",
        other:
          "Den IMAP-Server findest du in der Hilfe deines Anbieters. Er muss über Port 993 mit TLS erreichbar sein.",
      },
      provider: "Anbieter",
      otherProvider: "Anderer Anbieter",
      host: "IMAP-Server",
      username: "Benutzername",
      usernamePlaceholder: "bewerbung@meine-domain.de",
      password: "Passwort",
      updated: "{{time}} aktualisiert",
      synced: "{{time}} abgerufen",
      syncErrors: {
        loginRejected:
          "Der Server lehnt die Anmeldung ab. Aktualisiere deine Zugangsdaten, damit der Abruf weiterläuft.",
        connectionFailed:
          "Der Server ist nicht erreichbar. Appligator versucht es automatisch erneut.",
      },
      submitAdd: "Hinzufügen",
      submitUpdate: "Aktualisieren",
      errors: {
        providerRequired: "Bitte wähle einen Anbieter.",
        hostRequired: "Bitte gib den IMAP-Server an.",
        hostInvalid: "Bitte gib einen gültigen Servernamen an, z. B. imap.example.com.",
        usernameRequired: "Bitte gib den Benutzernamen an.",
        passwordRequired: "Bitte gib das Passwort an.",
        loginRejected:
          "Der Server hat die Anmeldung abgelehnt. Prüfe Benutzername und Passwort und ob IMAP aktiviert ist.",
        connectionFailed:
          "Die Verbindung zum Server ist fehlgeschlagen. Prüfe den IMAP-Server und versuche es erneut.",
        saveFailed:
          "Der Postfach-Zugang konnte nicht gespeichert werden. Bitte versuche es erneut.",
      },
      delete: {
        action: "Postfach-Zugang löschen",
        title: "Postfach-Zugang löschen?",
        description:
          "Deine Zugangsdaten für {{username}} werden endgültig gelöscht und die abgerufenen E-Mails aus Appligator entfernt. Dein Postfach und deine E-Mails dort bleiben unverändert.",
        confirm: "Löschen",
        cancel: "Abbrechen",
        error: "Der Postfach-Zugang konnte nicht gelöscht werden. Bitte versuche es erneut.",
      },
    },
    aiAssignment: {
      label: "E-Mails mit KI zuordnen",
      description:
        "Antworten und bekannte Absender ordnet Appligator ohne KI zu. Mit dieser Option sendet Appligator außerdem Absender, Empfänger, Betreff und Text neuer E-Mails sowie deine Bewerbungen an {{provider}}, um die passende Bewerbung und Aktivität zu erkennen und irrelevante E-Mails zu verwerfen. Das verbraucht dein KI-Guthaben.",
      noAccess:
        "Antworten und bekannte Absender ordnet Appligator automatisch zu. Füge einen KI-Zugang hinzu, um auch andere E-Mails zuordnen zu lassen.",
      error: "Die Einstellung konnte nicht gespeichert werden. Bitte versuche es erneut.",
    },
    toast: {
      added: "Postfach-Zugang hinzugefügt",
      updated: "Postfach-Zugang aktualisiert",
      deleted: "Postfach-Zugang gelöscht",
    },
  },
  emails: {
    loading: "E-Mails werden geladen …",
    loadingMore: "Weitere E-Mails werden geladen …",
    loadingMessage: "E-Mail wird geladen …",
    loadError: {
      title: "E-Mails konnten nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    loadMoreError: {
      title: "Weitere E-Mails konnten nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    detailLoadError: {
      title: "E-Mail konnte nicht geladen werden",
      description: "Prüfe deine Verbindung und versuche es erneut.",
    },
    notFound: {
      title: "E-Mail nicht gefunden",
      description: "Diese E-Mail gibt es nicht oder sie wurde gelöscht.",
      back: "Alle E-Mails anzeigen",
    },
    emptyArchive: {
      title: "Keine E-Mails",
      description: "Diese Bewerbungsphase enthält keine E-Mails.",
    },
    empty: {
      title: "Noch keine E-Mails",
      description: "Neue E-Mails erscheinen hier, sobald Appligator sie abgerufen hat.",
    },
    noAccount: {
      title: "Kein Postfach verbunden",
      description: "Füge einen Postfach-Zugang hinzu, damit Appligator deine E-Mails abrufen kann.",
      action: "Postfach-Zugang hinzufügen",
    },
    syncError: {
      title: "Abruf gestört",
      loginRejected:
        "Der Server lehnt die Anmeldung ab. Prüfe deinen Postfach-Zugang in den Einstellungen.",
      connectionFailed:
        "Der Server ist nicht erreichbar. Prüfe deinen Postfach-Zugang in den Einstellungen.",
      failed: "Die E-Mails konnten nicht abgerufen werden. Bitte versuche es erneut.",
    },
    sync: "Abrufen",
    status: {
      pending: "Zu prüfen",
      autoAssigned: "Automatisch zugeordnet",
      assigned: "Zugeordnet",
      dismissed: "Verworfen",
    },
    properties: {
      status: "Status",
      application: "Bewerbung",
      folder: "Ordner",
      attachments: "Anhänge",
    },
    folders: {
      inbox: "Eingang",
      sent: "Gesendet",
    },
    filesNotImported_one: "{{count}} Datei nicht übernommen",
    filesNotImported_other: "{{count}} Dateien nicht übernommen",
    assign: {
      action: "Bewerbung zuordnen",
      search: "Bewerbungen durchsuchen",
      searchPlaceholder: "Unternehmen oder Position",
      loading: "Bewerbungen werden geladen …",
      loadError: {
        title: "Bewerbungen konnten nicht geladen werden",
        description: "Prüfe deine Verbindung und versuche es erneut.",
      },
      noMatches: "Keine Bewerbung passt zu „{{search}}“.",
      noApplications: {
        title: "Keine Bewerbungen",
        description: "Füge zuerst eine Bewerbung hinzu, um ihr E-Mails zuzuordnen.",
      },
    },
    autoAssign: {
      action: "Automatisch zuordnen",
      suggested: "KI-Vorschlag erstellt",
      dismissed: "Als irrelevant verworfen",
      unassigned: "Keine passende Bewerbung erkannt",
      error: "Die automatische Zuordnung ist fehlgeschlagen. Bitte versuche es erneut.",
    },
    suggestion: {
      label: "KI-Vorschlag",
      description: "„{{type}}“ bei {{position}}",
      accept: "Vorschlag übernehmen",
      error: "Der Vorschlag konnte nicht übernommen werden. Bitte versuche es erneut.",
    },
    unassign: {
      action: "Zuordnung aufheben",
      title: "Zuordnung aufheben?",
      description:
        "Die Aktivität in der Bewerbung wird endgültig gelöscht, und die E-Mail steht wieder zur Prüfung bereit.",
      confirm: "Aufheben",
      cancel: "Abbrechen",
      error: "Die Zuordnung konnte nicht aufgehoben werden. Bitte versuche es erneut.",
    },
    dismiss: {
      action: "Verwerfen",
      title: "E-Mail verwerfen?",
      description:
        "Die E-Mail gilt dann als erledigt. In deinem Postfach bleibt sie unverändert, und du kannst sie später noch zuordnen.",
      confirm: "Verwerfen",
      cancel: "Abbrechen",
      error: "Die E-Mail konnte nicht verworfen werden. Bitte versuche es erneut.",
    },
    toast: {
      autoAssigned_one: "{{count}} E-Mail automatisch zugeordnet",
      autoAssigned_other: "{{count}} E-Mails automatisch zugeordnet",
      unassigned: "Zuordnung aufgehoben",
      newMails_one: "{{count}} neue E-Mail",
      newMails_other: "{{count}} neue E-Mails",
      noNewMails: "Keine neuen E-Mails",
      dismissed: "E-Mail verworfen",
    },
  },
  loadError: {
    retry: "Erneut versuchen",
  },
  error: {
    title: "Etwas ist schiefgelaufen",
    description:
      "Ein unerwarteter Fehler ist aufgetreten. Lade die Seite neu oder versuche es später erneut.",
    reload: "Seite neu laden",
  },
  notFound: {
    title: "Seite nicht gefunden",
    description: "Die gesuchte Seite existiert nicht mehr oder wurde verschoben.",
    openHomePage: "Startseite öffnen",
  },
};
