/**
 * Sample boards copied into every new account on first login.
 * Board, column and task names and subtask counts match the Figma design.
 * Shape: task = [title, description, subtasks[]], subtask = [title, isCompleted].
 */
export type SeedSubtask = [title: string, isCompleted: boolean];
export type SeedTask = [title: string, description: string, subtasks: SeedSubtask[]];
export type SeedBoard = { name: string; columns: { name: string; tasks: SeedTask[] }[] };

const s = (title: string, done = false): SeedSubtask => [title, done];

export const SEED_BOARDS: SeedBoard[] = [
  {
    name: "Platform Launch",
    columns: [
      {
        name: "Todo",
        tasks: [
          ["Build UI for onboarding flow", "", [s("Sign up page"), s("Sign in page"), s("Welcome page"), s("Onboarding step 1"), s("Onboarding step 2"), s("Onboarding step 3")]],
          ["Build UI for search", "", [s("Search page")]],
          ["Build settings UI", "", [s("Account page"), s("Billing page")]],
          [
            "QA and test all major user journeys",
            "Once we feel version one is ready, we need to rigorously test it both internally and externally to identify any major gaps.",
            [s("Internal testing"), s("External testing")],
          ],
        ],
      },
      {
        name: "Doing",
        tasks: [
          ["Design settings and search pages", "", [s("Settings - Account page", true), s("Settings - Billing page"), s("Search page")]],
          ["Add account management endpoints", "", [s("Upgrade plan", true), s("Cancel plan", true), s("Update payment method")]],
          ["Design onboarding flow", "", [s("Sign up page", true), s("Sign in page"), s("Welcome page")]],
          ["Add search endpoints", "", [s("Add search endpoint", true), s("Define search filters")]],
          ["Add authentication endpoints", "", [s("Define user model", true), s("Add auth endpoints")]],
          [
            "Research pricing points of various competitors and trial different business models",
            "We know what we're planning to build for version one. Now we need to finalise the first pricing model we'll use. Keep iterating the subtasks until we have a coherent proposition.",
            [
              s("Research competitor pricing and business models", true),
              s("Outline a business model that works for our solution", true),
              s("Talk to potential customers about our proposed solution and ask for fair price expectancy"),
            ],
          ],
        ],
      },
      {
        name: "Done",
        tasks: [
          ["Conduct 5 wireframe tests", "Ensure the layout continues to make sense and we have strong buy-in from potential users.", [s("Complete 5 wireframe prototype tests", true)]],
          ["Create wireframe prototype", "Create a greyscale clickable wireframe prototype to test our assumptions so far.", [s("Create clickable wireframe prototype in Balsamiq", true)]],
          [
            "Review results of usability tests and iterate",
            "Keep iterating through the subtasks until we're clear on the core concepts for the app.",
            [s("Meet to review notes from previous tests and plan changes", true), s("Make changes to paper prototypes", true), s("Conduct 5 usability tests", true)],
          ],
          [
            "Create paper prototypes and conduct 10 usability tests with potential customers",
            "",
            [s("Create paper prototypes for version one", true), s("Complete 10 usability tests", false)],
          ],
          ["Market discovery", "We need to define and refine our core product. Interviews will help us learn common pain points and help us define the strongest MVP.", [s("Interview 10 prospective customers", true)]],
          [
            "Competitor analysis",
            "",
            [s("Find direct and indirect competitors", true), s("SWOT analysis for each competitor", true)],
          ],
          [
            "Research the market",
            "We need to get a solid overview of the market to ensure we have up-to-date estimates of market size and demand.",
            [s("Write up research analysis", true), s("Calculate TAM", true)],
          ],
        ],
      },
    ],
  },
  {
    name: "Marketing Plan",
    columns: [
      {
        name: "Todo",
        tasks: [
          ["Plan Product Hunt launch", "", [s("Find hunter"), s("Gather assets"), s("Draft product page"), s("Notify customers"), s("Notify network"), s("Launch!")]],
          ["Share on Show HN", "", [s("Draft out HN post"), s("Get feedback and refine"), s("Publish post")]],
          ["Write launch article to publish on multiple channels", "", [s("Write article"), s("Publish on LinkedIn"), s("Publish on Inndie Hackers"), s("Publish on Medium")]],
        ],
      },
      { name: "Doing", tasks: [] },
      { name: "Done", tasks: [] },
    ],
  },
  {
    name: "Roadmap",
    columns: [
      {
        name: "Now",
        tasks: [
          ["Launch version one", "", [s("Launch privately to our waitlist"), s("Launch publicly on PH, HN, etc.")]],
          ["Review early feedback and plan next steps for roadmap", "Beyond the initial launch, we're keeping the initial roadmap completely empty. This meeting will help us plan out our next steps based on actual customer feedback.", [s("Interview 10 customers"), s("Review common customer pain points and suggestions"), s("Outline next steps for our roadmap")]],
        ],
      },
      { name: "Next", tasks: [] },
      { name: "Later", tasks: [] },
    ],
  },
];
