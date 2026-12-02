// Generated from the standalone reference (legacy-builders-accelerator.html). Edit with care.
import type { FormSection, Option } from "@/model/application";

export const stageOptions: Option[] = [
  {
    "value": "idea",
    "label": {
      "en": "Idea",
      "fr": "Idée"
    }
  },
  {
    "value": "validation",
    "label": {
      "en": "Validation",
      "fr": "Validation"
    }
  },
  {
    "value": "mvp",
    "label": {
      "en": "Prototype / MVP",
      "fr": "Prototype / MVP"
    }
  },
  {
    "value": "early_revenue",
    "label": {
      "en": "Early revenue",
      "fr": "Premiers revenus"
    }
  },
  {
    "value": "growth",
    "label": {
      "en": "Growth",
      "fr": "Croissance"
    }
  },
  {
    "value": "established",
    "label": {
      "en": "Established SME",
      "fr": "PME établie"
    }
  }
];

export const industryOptions: Option[] = [
  {
    "value": "agriculture",
    "label": {
      "en": "Agriculture & agribusiness",
      "fr": "Agriculture et agro-industrie"
    }
  },
  {
    "value": "manufacturing",
    "label": {
      "en": "Manufacturing",
      "fr": "Industrie manufacturière"
    }
  },
  {
    "value": "logistics",
    "label": {
      "en": "Logistics & transport",
      "fr": "Logistique et transport"
    }
  },
  {
    "value": "healthcare",
    "label": {
      "en": "Healthcare",
      "fr": "Santé"
    }
  },
  {
    "value": "education",
    "label": {
      "en": "Education",
      "fr": "Éducation"
    }
  },
  {
    "value": "financial_services",
    "label": {
      "en": "Financial services",
      "fr": "Services financiers"
    }
  },
  {
    "value": "energy",
    "label": {
      "en": "Energy",
      "fr": "Énergie"
    }
  },
  {
    "value": "infrastructure",
    "label": {
      "en": "Infrastructure & construction",
      "fr": "Infrastructures et BTP"
    }
  },
  {
    "value": "consumer",
    "label": {
      "en": "Consumer products & retail",
      "fr": "Biens de consommation et commerce"
    }
  },
  {
    "value": "professional_services",
    "label": {
      "en": "Professional services",
      "fr": "Services professionnels"
    }
  },
  {
    "value": "technology",
    "label": {
      "en": "Technology",
      "fr": "Technologie"
    }
  },
  {
    "value": "creative",
    "label": {
      "en": "Creative & media",
      "fr": "Industries créatives et médias"
    }
  },
  {
    "value": "other",
    "label": {
      "en": "Other",
      "fr": "Autre"
    }
  }
];

export const documentKindOptions: Option[] = [
  {
    "value": "pitch_deck",
    "label": {
      "en": "Pitch deck",
      "fr": "Présentation (pitch deck)"
    }
  },
  {
    "value": "resume",
    "label": {
      "en": "Founder résumé",
      "fr": "CV du fondateur"
    }
  },
  {
    "value": "demo",
    "label": {
      "en": "Product demonstration",
      "fr": "Démonstration du produit"
    }
  },
  {
    "value": "business_plan",
    "label": {
      "en": "Business plan",
      "fr": "Plan d'affaires"
    }
  },
  {
    "value": "financials",
    "label": {
      "en": "Financial projections",
      "fr": "Projections financières"
    }
  },
  {
    "value": "incorporation",
    "label": {
      "en": "Incorporation documents",
      "fr": "Documents d'immatriculation"
    }
  },
  {
    "value": "validation",
    "label": {
      "en": "Customer validation evidence",
      "fr": "Preuves de validation client"
    }
  },
  {
    "value": "other",
    "label": {
      "en": "Other supporting information",
      "fr": "Autres informations"
    }
  }
];

export const applicationSections: FormSection[] = [
  {
    "key": "contact",
    "title": {
      "en": "You and your background",
      "fr": "Vous et votre parcours"
    },
    "fields": [
      {
        "name": "firstName",
        "type": "text",
        "label": {
          "en": "First name",
          "fr": "Prénom"
        },
        "required": true,
        "half": true,
        "max": 80
      },
      {
        "name": "lastName",
        "type": "text",
        "label": {
          "en": "Last name",
          "fr": "Nom"
        },
        "required": true,
        "half": true,
        "max": 80
      },
      {
        "name": "phone",
        "type": "tel",
        "label": {
          "en": "Phone number (with country code)",
          "fr": "Téléphone (avec indicatif)"
        },
        "required": true,
        "half": true,
        "max": 30,
        "help": {
          "en": "e.g. +237 6XX XXX XXX",
          "fr": "ex. +237 6XX XXX XXX"
        }
      },
      {
        "name": "whatsapp",
        "type": "tel",
        "label": {
          "en": "WhatsApp number, if different",
          "fr": "Numéro WhatsApp, s'il est différent"
        },
        "half": true,
        "max": 30
      },
      {
        "name": "country",
        "type": "country",
        "label": {
          "en": "Country of residence",
          "fr": "Pays de résidence"
        },
        "required": true,
        "half": true
      },
      {
        "name": "city",
        "type": "text",
        "label": {
          "en": "City",
          "fr": "Ville"
        },
        "required": true,
        "half": true,
        "max": 80
      },
      {
        "name": "language",
        "type": "select",
        "label": {
          "en": "Preferred language",
          "fr": "Langue préférée"
        },
        "required": true,
        "half": true,
        "options": [
          {
            "value": "en",
            "label": {
              "en": "English",
              "fr": "Anglais"
            }
          },
          {
            "value": "fr",
            "label": {
              "en": "French",
              "fr": "Français"
            }
          }
        ]
      },
      {
        "name": "timezone",
        "type": "text",
        "label": {
          "en": "Time zone",
          "fr": "Fuseau horaire"
        },
        "half": true,
        "max": 60,
        "help": {
          "en": "e.g. Africa/Douala",
          "fr": "ex. Africa/Douala"
        }
      },
      {
        "name": "linkedin",
        "type": "url",
        "label": {
          "en": "LinkedIn profile",
          "fr": "Profil LinkedIn"
        },
        "max": 300
      },
      {
        "name": "background",
        "type": "textarea",
        "label": {
          "en": "Professional background",
          "fr": "Parcours professionnel"
        },
        "required": true,
        "max": 2000
      },
      {
        "name": "entrepreneurialExperience",
        "type": "textarea",
        "label": {
          "en": "Entrepreneurial experience",
          "fr": "Expérience entrepreneuriale"
        },
        "max": 2000
      },
      {
        "name": "industryExperience",
        "type": "textarea",
        "label": {
          "en": "Relevant industry experience",
          "fr": "Expérience sectorielle pertinente"
        },
        "max": 2000
      },
      {
        "name": "discovery",
        "type": "select",
        "label": {
          "en": "How did you hear about Legacy Builders?",
          "fr": "Comment avez-vous connu Legacy Builders ?"
        },
        "required": true,
        "options": [
          {
            "value": "referral",
            "label": {
              "en": "Referred by someone",
              "fr": "Recommandation"
            }
          },
          {
            "value": "social",
            "label": {
              "en": "Social media",
              "fr": "Réseaux sociaux"
            }
          },
          {
            "value": "event",
            "label": {
              "en": "Event",
              "fr": "Événement"
            }
          },
          {
            "value": "media",
            "label": {
              "en": "Legacy Builders Media",
              "fr": "Legacy Builders Media"
            }
          },
          {
            "value": "search",
            "label": {
              "en": "Web search",
              "fr": "Recherche web"
            }
          },
          {
            "value": "partner",
            "label": {
              "en": "Partner organization",
              "fr": "Organisation partenaire"
            }
          },
          {
            "value": "other",
            "label": {
              "en": "Other",
              "fr": "Autre"
            }
          }
        ]
      },
      {
        "name": "referrer",
        "type": "text",
        "label": {
          "en": "Who referred you?",
          "fr": "Qui vous a recommandé ?"
        },
        "showIf": {
          "field": "discovery",
          "in": [
            "referral"
          ]
        },
        "max": 120
      }
    ]
  },
  {
    "key": "team",
    "title": {
      "en": "Your founding team",
      "fr": "Votre équipe fondatrice"
    },
    "fields": [
      {
        "name": "hasCofounders",
        "type": "yesno",
        "label": {
          "en": "Do you have co-founders?",
          "fr": "Avez-vous des cofondateurs ?"
        },
        "required": true
      },
      {
        "name": "cofounders",
        "type": "repeater",
        "label": {
          "en": "Co-founders",
          "fr": "Cofondateurs"
        },
        "showIf": {
          "field": "hasCofounders",
          "in": [
            "yes"
          ]
        },
        "fields": [
          {
            "name": "name",
            "type": "text",
            "label": {
              "en": "Name",
              "fr": "Nom"
            },
            "required": true,
            "max": 120
          },
          {
            "name": "role",
            "type": "text",
            "label": {
              "en": "Role",
              "fr": "Rôle"
            },
            "required": true,
            "max": 120
          },
          {
            "name": "email",
            "type": "email",
            "label": {
              "en": "Email (for profile invitation)",
              "fr": "E-mail (pour l'invitation)"
            },
            "max": 200
          },
          {
            "name": "commitment",
            "type": "select",
            "label": {
              "en": "Commitment",
              "fr": "Engagement"
            },
            "options": [
              {
                "value": "full_time",
                "label": {
                  "en": "Full-time",
                  "fr": "Temps plein"
                }
              },
              {
                "value": "part_time",
                "label": {
                  "en": "Part-time",
                  "fr": "Temps partiel"
                }
              }
            ]
          },
          {
            "name": "experience",
            "type": "textarea",
            "label": {
              "en": "Relevant experience",
              "fr": "Expérience pertinente"
            },
            "max": 1000
          }
        ]
      },
      {
        "name": "yourRole",
        "type": "text",
        "label": {
          "en": "Your role in the venture",
          "fr": "Votre rôle dans l'entreprise"
        },
        "required": true,
        "half": true,
        "max": 120
      },
      {
        "name": "yourCommitment",
        "type": "select",
        "label": {
          "en": "Your commitment",
          "fr": "Votre engagement"
        },
        "required": true,
        "half": true,
        "options": [
          {
            "value": "full_time",
            "label": {
              "en": "Full-time",
              "fr": "Temps plein"
            }
          },
          {
            "value": "part_time",
            "label": {
              "en": "Part-time",
              "fr": "Temps partiel"
            }
          }
        ]
      },
      {
        "name": "capabilities",
        "type": "textarea",
        "label": {
          "en": "Technical and commercial capabilities of the team",
          "fr": "Compétences techniques et commerciales de l'équipe"
        },
        "required": true,
        "max": 2000
      },
      {
        "name": "ownership",
        "type": "textarea",
        "label": {
          "en": "Current ownership arrangements, if established",
          "fr": "Répartition actuelle du capital, si établie"
        },
        "max": 1000
      },
      {
        "name": "gaps",
        "type": "textarea",
        "label": {
          "en": "Important capability gaps",
          "fr": "Lacunes importantes en compétences"
        },
        "max": 1500
      }
    ]
  },
  {
    "key": "company",
    "title": {
      "en": "Your company",
      "fr": "Votre entreprise"
    },
    "intro": {
      "en": "You can apply without an incorporated business or final company name.",
      "fr": "Vous pouvez postuler sans société immatriculée ni nom définitif."
    },
    "fields": [
      {
        "name": "companyName",
        "type": "text",
        "label": {
          "en": "Company or proposed venture name",
          "fr": "Nom de l'entreprise ou du projet"
        },
        "required": true,
        "max": 160
      },
      {
        "name": "website",
        "type": "url",
        "label": {
          "en": "Website",
          "fr": "Site web"
        },
        "max": 300,
        "half": true
      },
      {
        "name": "industry",
        "type": "select",
        "label": {
          "en": "Industry",
          "fr": "Secteur"
        },
        "required": true,
        "options": [
          {
            "value": "agriculture",
            "label": {
              "en": "Agriculture & agribusiness",
              "fr": "Agriculture et agro-industrie"
            }
          },
          {
            "value": "manufacturing",
            "label": {
              "en": "Manufacturing",
              "fr": "Industrie manufacturière"
            }
          },
          {
            "value": "logistics",
            "label": {
              "en": "Logistics & transport",
              "fr": "Logistique et transport"
            }
          },
          {
            "value": "healthcare",
            "label": {
              "en": "Healthcare",
              "fr": "Santé"
            }
          },
          {
            "value": "education",
            "label": {
              "en": "Education",
              "fr": "Éducation"
            }
          },
          {
            "value": "financial_services",
            "label": {
              "en": "Financial services",
              "fr": "Services financiers"
            }
          },
          {
            "value": "energy",
            "label": {
              "en": "Energy",
              "fr": "Énergie"
            }
          },
          {
            "value": "infrastructure",
            "label": {
              "en": "Infrastructure & construction",
              "fr": "Infrastructures et BTP"
            }
          },
          {
            "value": "consumer",
            "label": {
              "en": "Consumer products & retail",
              "fr": "Biens de consommation et commerce"
            }
          },
          {
            "value": "professional_services",
            "label": {
              "en": "Professional services",
              "fr": "Services professionnels"
            }
          },
          {
            "value": "technology",
            "label": {
              "en": "Technology",
              "fr": "Technologie"
            }
          },
          {
            "value": "creative",
            "label": {
              "en": "Creative & media",
              "fr": "Industries créatives et médias"
            }
          },
          {
            "value": "other",
            "label": {
              "en": "Other",
              "fr": "Autre"
            }
          }
        ],
        "half": true
      },
      {
        "name": "subsector",
        "type": "text",
        "label": {
          "en": "Subsector",
          "fr": "Sous-secteur"
        },
        "max": 120,
        "half": true
      },
      {
        "name": "countryOfOperation",
        "type": "country",
        "label": {
          "en": "Main country of operation",
          "fr": "Principal pays d'activité"
        },
        "required": true,
        "half": true
      },
      {
        "name": "headquarters",
        "type": "text",
        "label": {
          "en": "Headquarters (city)",
          "fr": "Siège (ville)"
        },
        "max": 120,
        "half": true
      },
      {
        "name": "foundingYear",
        "type": "number",
        "label": {
          "en": "Founding year",
          "fr": "Année de création"
        },
        "half": true
      },
      {
        "name": "legalStatus",
        "type": "select",
        "label": {
          "en": "Incorporation status / legal entity",
          "fr": "Statut juridique"
        },
        "required": true,
        "options": [
          {
            "value": "not_incorporated",
            "label": {
              "en": "Not yet incorporated",
              "fr": "Pas encore immatriculée"
            }
          },
          {
            "value": "sole_prop",
            "label": {
              "en": "Sole proprietorship / Établissement",
              "fr": "Entreprise individuelle / Établissement"
            }
          },
          {
            "value": "sarl",
            "label": {
              "en": "SARL / Limited liability company",
              "fr": "SARL"
            }
          },
          {
            "value": "sas",
            "label": {
              "en": "SAS / SA",
              "fr": "SAS / SA"
            }
          },
          {
            "value": "cooperative",
            "label": {
              "en": "Cooperative / GIC",
              "fr": "Coopérative / GIC"
            }
          },
          {
            "value": "ngo",
            "label": {
              "en": "Non-profit / Association",
              "fr": "Association / ONG"
            }
          },
          {
            "value": "foreign",
            "label": {
              "en": "Foreign entity",
              "fr": "Entité étrangère"
            }
          },
          {
            "value": "other",
            "label": {
              "en": "Other",
              "fr": "Autre"
            }
          }
        ]
      },
      {
        "name": "stage",
        "type": "select",
        "label": {
          "en": "Current business stage",
          "fr": "Stade actuel"
        },
        "required": true,
        "options": [
          {
            "value": "idea",
            "label": {
              "en": "Idea",
              "fr": "Idée"
            }
          },
          {
            "value": "validation",
            "label": {
              "en": "Validation",
              "fr": "Validation"
            }
          },
          {
            "value": "mvp",
            "label": {
              "en": "Prototype / MVP",
              "fr": "Prototype / MVP"
            }
          },
          {
            "value": "early_revenue",
            "label": {
              "en": "Early revenue",
              "fr": "Premiers revenus"
            }
          },
          {
            "value": "growth",
            "label": {
              "en": "Growth",
              "fr": "Croissance"
            }
          },
          {
            "value": "established",
            "label": {
              "en": "Established SME",
              "fr": "PME établie"
            }
          }
        ],
        "half": true
      },
      {
        "name": "employees",
        "type": "number",
        "label": {
          "en": "Number of employees",
          "fr": "Nombre d'employés"
        },
        "half": true
      },
      {
        "name": "currentMarkets",
        "type": "text",
        "label": {
          "en": "Current operating markets",
          "fr": "Marchés actuels"
        },
        "max": 300
      },
      {
        "name": "expansionMarkets",
        "type": "text",
        "label": {
          "en": "Intended expansion markets",
          "fr": "Marchés d'expansion visés"
        },
        "max": 300
      }
    ]
  },
  {
    "key": "problem",
    "title": {
      "en": "Problem and solution",
      "fr": "Problème et solution"
    },
    "fields": [
      {
        "name": "pitch",
        "type": "textarea",
        "label": {
          "en": "Describe your business in one or two sentences",
          "fr": "Décrivez votre entreprise en une ou deux phrases"
        },
        "required": true,
        "max": 400
      },
      {
        "name": "problem",
        "type": "textarea",
        "label": {
          "en": "What problem are you solving?",
          "fr": "Quel problème résolvez-vous ?"
        },
        "required": true,
        "max": 2000
      },
      {
        "name": "whoHasIt",
        "type": "textarea",
        "label": {
          "en": "Who experiences this problem?",
          "fr": "Qui rencontre ce problème ?"
        },
        "required": true,
        "max": 1500
      },
      {
        "name": "currentSolutions",
        "type": "textarea",
        "label": {
          "en": "How do customers address it today, and why is that insufficient?",
          "fr": "Comment les clients y répondent-ils aujourd'hui, et pourquoi est-ce insuffisant ?"
        },
        "required": true,
        "max": 2000
      },
      {
        "name": "solution",
        "type": "textarea",
        "label": {
          "en": "Your proposed solution",
          "fr": "Votre solution"
        },
        "required": true,
        "max": 2000
      },
      {
        "name": "differentiation",
        "type": "textarea",
        "label": {
          "en": "Why is your solution differentiated?",
          "fr": "En quoi votre solution se distingue-t-elle ?"
        },
        "required": true,
        "max": 1500
      },
      {
        "name": "whyNow",
        "type": "textarea",
        "label": {
          "en": "Why does this opportunity exist now?",
          "fr": "Pourquoi cette opportunité existe-t-elle maintenant ?"
        },
        "max": 1500
      }
    ]
  },
  {
    "key": "market",
    "title": {
      "en": "Market opportunity",
      "fr": "Opportunité de marché"
    },
    "fields": [
      {
        "name": "segments",
        "type": "textarea",
        "label": {
          "en": "Target customer segments",
          "fr": "Segments de clientèle cibles"
        },
        "required": true,
        "max": 1500
      },
      {
        "name": "geographies",
        "type": "text",
        "label": {
          "en": "Geographic markets",
          "fr": "Marchés géographiques"
        },
        "required": true,
        "max": 300
      },
      {
        "name": "marketSize",
        "type": "textarea",
        "label": {
          "en": "Market size and supporting assumptions",
          "fr": "Taille du marché et hypothèses"
        },
        "max": 2000,
        "help": {
          "en": "Show your reasoning; estimates are fine if assumptions are stated.",
          "fr": "Expliquez votre raisonnement ; les estimations sont acceptées si les hypothèses sont précisées."
        }
      },
      {
        "name": "directCompetitors",
        "type": "textarea",
        "label": {
          "en": "Direct competitors",
          "fr": "Concurrents directs"
        },
        "max": 1500
      },
      {
        "name": "indirectCompetitors",
        "type": "textarea",
        "label": {
          "en": "Indirect competitors and alternatives",
          "fr": "Concurrents indirects et alternatives"
        },
        "max": 1500
      },
      {
        "name": "advantages",
        "type": "textarea",
        "label": {
          "en": "Competitive advantages",
          "fr": "Avantages concurrentiels"
        },
        "required": true,
        "max": 1500
      },
      {
        "name": "barriers",
        "type": "textarea",
        "label": {
          "en": "Market entry barriers",
          "fr": "Barrières à l'entrée"
        },
        "max": 1500
      },
      {
        "name": "buyingBehavior",
        "type": "textarea",
        "label": {
          "en": "How do your customers buy?",
          "fr": "Comment vos clients achètent-ils ?"
        },
        "max": 1500
      }
    ]
  },
  {
    "key": "traction",
    "title": {
      "en": "Business model and traction",
      "fr": "Modèle économique et traction"
    },
    "intro": {
      "en": "Early-stage? Tick \"Not yet available\" where a metric does not apply yet.",
      "fr": "Au démarrage ? Cochez « Pas encore disponible » lorsqu'un indicateur ne s'applique pas encore."
    },
    "fields": [
      {
        "name": "revenueModel",
        "type": "select",
        "label": {
          "en": "Revenue model",
          "fr": "Modèle de revenus"
        },
        "required": true,
        "options": [
          {
            "value": "product_sales",
            "label": {
              "en": "Product sales",
              "fr": "Vente de produits"
            }
          },
          {
            "value": "services",
            "label": {
              "en": "Services / fees",
              "fr": "Services / honoraires"
            }
          },
          {
            "value": "subscription",
            "label": {
              "en": "Subscription",
              "fr": "Abonnement"
            }
          },
          {
            "value": "commission",
            "label": {
              "en": "Commission / marketplace",
              "fr": "Commission / place de marché"
            }
          },
          {
            "value": "licensing",
            "label": {
              "en": "Licensing",
              "fr": "Licences"
            }
          },
          {
            "value": "advertising",
            "label": {
              "en": "Advertising",
              "fr": "Publicité"
            }
          },
          {
            "value": "undecided",
            "label": {
              "en": "Not yet decided",
              "fr": "Pas encore défini"
            }
          }
        ],
        "half": true
      },
      {
        "name": "productStage",
        "type": "select",
        "label": {
          "en": "Product / service development stage",
          "fr": "Stade de développement de l'offre"
        },
        "required": true,
        "options": [
          {
            "value": "concept",
            "label": {
              "en": "Concept",
              "fr": "Concept"
            }
          },
          {
            "value": "prototype",
            "label": {
              "en": "Prototype",
              "fr": "Prototype"
            }
          },
          {
            "value": "pilot",
            "label": {
              "en": "Pilot",
              "fr": "Pilote"
            }
          },
          {
            "value": "launched",
            "label": {
              "en": "Launched",
              "fr": "Lancé"
            }
          },
          {
            "value": "scaling",
            "label": {
              "en": "Scaling",
              "fr": "En croissance"
            }
          }
        ],
        "half": true
      },
      {
        "name": "pricing",
        "type": "textarea",
        "label": {
          "en": "Pricing strategy",
          "fr": "Stratégie de prix"
        },
        "max": 1500
      },
      {
        "name": "customers",
        "type": "number",
        "label": {
          "en": "Number of customers or users",
          "fr": "Nombre de clients ou d'utilisateurs"
        },
        "allowUnknown": true,
        "half": true
      },
      {
        "name": "payingCustomers",
        "type": "number",
        "label": {
          "en": "Number of paying customers",
          "fr": "Nombre de clients payants"
        },
        "allowUnknown": true,
        "half": true
      },
      {
        "name": "monthlyRevenue",
        "type": "number",
        "label": {
          "en": "Average monthly revenue (last 3 months)",
          "fr": "Chiffre d'affaires mensuel moyen (3 derniers mois)"
        },
        "allowUnknown": true,
        "half": true
      },
      {
        "name": "revenueCurrency",
        "type": "currency",
        "label": {
          "en": "Revenue currency",
          "fr": "Devise du chiffre d'affaires"
        },
        "half": true
      },
      {
        "name": "historicalRevenue",
        "type": "textarea",
        "label": {
          "en": "Historical revenue, where available",
          "fr": "Historique du chiffre d'affaires, si disponible"
        },
        "max": 1000
      },
      {
        "name": "validation",
        "type": "textarea",
        "label": {
          "en": "Customer validation evidence, pilots, contracts and partnerships",
          "fr": "Preuves de validation client, pilotes, contrats et partenariats"
        },
        "required": true,
        "max": 2000
      },
      {
        "name": "growthMetrics",
        "type": "textarea",
        "label": {
          "en": "Key growth metrics",
          "fr": "Principaux indicateurs de croissance"
        },
        "max": 1500
      },
      {
        "name": "challenges",
        "type": "textarea",
        "label": {
          "en": "Key business challenges",
          "fr": "Principaux défis"
        },
        "required": true,
        "max": 1500
      }
    ]
  },
  {
    "key": "financials",
    "title": {
      "en": "Financial information",
      "fr": "Informations financières"
    },
    "intro": {
      "en": "Answer what applies to your stage. All financial information is confidential.",
      "fr": "Répondez selon votre stade. Toutes les informations financières sont confidentielles."
    },
    "fields": [
      {
        "name": "currency",
        "type": "currency",
        "label": {
          "en": "Reporting currency",
          "fr": "Devise de référence"
        },
        "required": true,
        "half": true
      },
      {
        "name": "capitalRaised",
        "type": "number",
        "label": {
          "en": "Total capital raised to date",
          "fr": "Capital levé à ce jour"
        },
        "allowUnknown": true,
        "half": true
      },
      {
        "name": "capitalSources",
        "type": "select",
        "label": {
          "en": "Main source of existing capital",
          "fr": "Principale source de capital"
        },
        "options": [
          {
            "value": "none",
            "label": {
              "en": "None yet",
              "fr": "Aucun pour l'instant"
            }
          },
          {
            "value": "self",
            "label": {
              "en": "Personal savings",
              "fr": "Épargne personnelle"
            }
          },
          {
            "value": "ffa",
            "label": {
              "en": "Friends & family",
              "fr": "Proches"
            }
          },
          {
            "value": "grant",
            "label": {
              "en": "Grants / competitions",
              "fr": "Subventions / concours"
            }
          },
          {
            "value": "angel",
            "label": {
              "en": "Angel investors",
              "fr": "Business angels"
            }
          },
          {
            "value": "vc",
            "label": {
              "en": "Venture capital",
              "fr": "Capital-risque"
            }
          },
          {
            "value": "debt",
            "label": {
              "en": "Bank / microfinance loan",
              "fr": "Prêt bancaire / microfinance"
            }
          },
          {
            "value": "other",
            "label": {
              "en": "Other",
              "fr": "Autre"
            }
          }
        ],
        "half": true
      },
      {
        "name": "monthlyExpenses",
        "type": "number",
        "label": {
          "en": "Monthly operating expenses",
          "fr": "Dépenses mensuelles d'exploitation"
        },
        "allowUnknown": true,
        "half": true
      },
      {
        "name": "cashBalance",
        "type": "number",
        "label": {
          "en": "Current cash balance",
          "fr": "Trésorerie actuelle"
        },
        "allowUnknown": true,
        "half": true
      },
      {
        "name": "runwayMonths",
        "type": "number",
        "label": {
          "en": "Estimated runway (months)",
          "fr": "Autonomie estimée (mois)"
        },
        "allowUnknown": true,
        "half": true
      },
      {
        "name": "hasDebt",
        "type": "yesno",
        "label": {
          "en": "Do you have existing debt obligations?",
          "fr": "Avez-vous des dettes en cours ?"
        }
      },
      {
        "name": "debtDetails",
        "type": "textarea",
        "label": {
          "en": "Describe the debt obligations",
          "fr": "Décrivez ces dettes"
        },
        "showIf": {
          "field": "hasDebt",
          "in": [
            "yes"
          ]
        },
        "max": 1000
      },
      {
        "name": "fundingNeed",
        "type": "textarea",
        "label": {
          "en": "Funding requirements and expected use of future capital",
          "fr": "Besoins de financement et utilisation prévue"
        },
        "max": 1500
      }
    ]
  },
  {
    "key": "africa",
    "title": {
      "en": "African economic alignment",
      "fr": "Alignement économique africain"
    },
    "fields": [
      {
        "name": "markets",
        "type": "text",
        "label": {
          "en": "Which African markets do you serve or intend to serve?",
          "fr": "Quels marchés africains servez-vous ou visez-vous ?"
        },
        "required": true,
        "max": 300
      },
      {
        "name": "localNeeds",
        "type": "textarea",
        "label": {
          "en": "How does your business address local market needs?",
          "fr": "Comment répondez-vous aux besoins du marché local ?"
        },
        "required": true,
        "max": 1500
      },
      {
        "name": "constraints",
        "type": "textarea",
        "label": {
          "en": "Regulatory or infrastructure challenges",
          "fr": "Défis réglementaires ou d'infrastructures"
        },
        "max": 1500
      },
      {
        "name": "payments",
        "type": "textarea",
        "label": {
          "en": "Currency and payment considerations",
          "fr": "Enjeux de devises et de paiement"
        },
        "max": 1500
      },
      {
        "name": "contribution",
        "type": "textarea",
        "label": {
          "en": "Potential economic or social contribution",
          "fr": "Contribution économique ou sociale potentielle"
        },
        "required": true,
        "max": 1500
      },
      {
        "name": "jobs",
        "type": "number",
        "label": {
          "en": "Jobs you expect to create in 3 years",
          "fr": "Emplois que vous prévoyez de créer en 3 ans"
        },
        "half": true
      },
      {
        "name": "crossBorder",
        "type": "textarea",
        "label": {
          "en": "Cross-border expansion opportunities",
          "fr": "Opportunités d'expansion transfrontalière"
        },
        "max": 1500
      }
    ]
  },
  {
    "key": "commitment",
    "title": {
      "en": "Program commitment",
      "fr": "Engagement dans le programme"
    },
    "fields": [
      {
        "name": "weeklyHours",
        "type": "select",
        "label": {
          "en": "Weekly time you can commit",
          "fr": "Temps hebdomadaire disponible"
        },
        "required": true,
        "options": [
          {
            "value": "lt5",
            "label": {
              "en": "Fewer than 5 hours",
              "fr": "Moins de 5 heures"
            }
          },
          {
            "value": "5_10",
            "label": {
              "en": "5–10 hours",
              "fr": "5 à 10 heures"
            }
          },
          {
            "value": "10_20",
            "label": {
              "en": "10–20 hours",
              "fr": "10 à 20 heures"
            }
          },
          {
            "value": "gt20",
            "label": {
              "en": "More than 20 hours",
              "fr": "Plus de 20 heures"
            }
          }
        ]
      },
      {
        "name": "motivation",
        "type": "textarea",
        "label": {
          "en": "Why do you want to join Legacy Builders Accelerator?",
          "fr": "Pourquoi souhaitez-vous rejoindre Legacy Builders Accelerator ?"
        },
        "required": true,
        "max": 2000
      },
      {
        "name": "outcomes",
        "type": "textarea",
        "label": {
          "en": "What outcomes do you expect by the end of the program?",
          "fr": "Quels résultats attendez-vous à la fin du programme ?"
        },
        "required": true,
        "max": 1500
      },
      {
        "name": "otherCommitments",
        "type": "textarea",
        "label": {
          "en": "Current business and professional commitments",
          "fr": "Engagements professionnels actuels"
        },
        "max": 1000
      },
      {
        "name": "agreeDeliverables",
        "type": "checkbox",
        "label": {
          "en": "I am willing to complete mandatory weekly deliverables backed by evidence.",
          "fr": "Je m'engage à réaliser les livrables hebdomadaires obligatoires, appuyés par des preuves."
        },
        "required": true
      },
      {
        "name": "agreeFeedback",
        "type": "checkbox",
        "label": {
          "en": "I am open to candid feedback from mentors and peers.",
          "fr": "Je suis ouvert(e) aux retours francs des mentors et des pairs."
        },
        "required": true
      },
      {
        "name": "agreeParticipation",
        "type": "checkbox",
        "label": {
          "en": "I can attend weekly sessions according to the cohort calendar.",
          "fr": "Je peux assister aux sessions hebdomadaires selon le calendrier de la cohorte."
        },
        "required": true
      }
    ]
  },
  {
    "key": "documents",
    "title": {
      "en": "Supporting materials",
      "fr": "Pièces justificatives"
    },
    "intro": {
      "en": "All materials are optional but strengthen your application. Files are stored privately and shared only with the admissions team.",
      "fr": "Tous les documents sont facultatifs mais renforcent votre candidature. Les fichiers sont stockés de façon privée et partagés uniquement avec l'équipe d'admission."
    },
    "fields": []
  }
];

export const sectionKeys = applicationSections.map((s) => s.key);

export const getSection = (key: string) => applicationSections.find((s) => s.key === key);
