<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# Patine Pro items

None of these is in `patine-ui`. `npx patine add <item>` writes `components/patine/<item>.tsx`, and the import is `import { WalletStack } from '@/components/patine/wallet-stack'`. An item's props and rules: `get_component_docs`, or https://patine.dev/signature/<slug>.md.

## Signature pieces

- **Product Gallery** `product-gallery`: A product the user turns, spins and looks at closely before buying. Exports ProductGallery, SwatchGroup. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Terrain** `terrain`: Shows a week of activity as a landscape you turn. Exports Terrain. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Receipt** `receipt`: Prints line by line after payment, swings, and tears off. Exports Receipt. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Wallet Stack** `wallet-stack`: Holds a user's cards: fan them out, lift one, turn it over. Exports WalletStack, WalletCard, WalletCardBack. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Passcode** `passcode` (free): Unlocks the app: dots fill, refuse a wrong code, then open. Exports Passcode, Keycap. Needs react-native-reanimated, react-native-svg.
- **Pulse Chart** `pulse-chart`: A price line users scrub, measure and switch ranges on. Exports PulseChart, Odometer, Pill, Segmented. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Card Form** `card-form`: A payment card that fills in as the user types and turns over for the code. Exports CardForm, NetworkMark, DigitRow, FocusFrame, LiveCard, WrittenText. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Seat Map** `seat-map`: Picks a seat in a cabin drawn in depth. Exports SeatMap. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Globe** `globe`: Shows routes flying across a world of dots. Exports Globe. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Ticket** `ticket` (free): A boarding pass or event ticket that tilts, turns over and tears. Exports Ticket, Detail, TicketCode, TicketFields, TicketRoute. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Scratch Card** `scratch-card`: Reveals a reward or a discount when the user rubs it. Exports ScratchCard. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Route Tracker** `route-tracker`: Follows an order on its way, along a road in depth. Exports RouteTracker. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Rings** `rings`: Tracks daily goals and closes each one with a burst. Exports Rings. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Cover Flow** `cover-flow`: Browses albums, films or books as covers on a shelf. Exports CoverFlow. Needs react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Now Playing** `now-playing`: A mini player the user pulls up into the whole player. Exports NowPlaying, CoverArt, PlayButton, ProgressLine, SkipButton, WaveSlider. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Swipe Deck** `swipe-deck`: Cards the user throws right or left to decide, and can catch again. Exports SwipeDeck, DeckCard, RoundButton. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Story Viewer** `story-viewer`: Stories that open out of a ring and turn like a cube. Exports StoryViewer, StoryRings, StoryArt, StoryCard. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Voice Message** `voice-message`: Hold to record, slide away to discard, let go to send. Exports VoiceMessage, LiveWave, MicButton, VoiceBubble. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Orb** `orb`: Shows your assistant listening, thinking and speaking. Exports Orb. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Dial** `dial`: Sets an amount, a weight or a time with a flick. Exports Dial. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Liquid Tabs** `liquid-tabs` (free): A tab bar whose marker flows from tab to tab. Exports LiquidTabs. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Pull to Refresh** `pull-refresh` (free): Refreshes a list with a drop that stretches and lets go. Exports PullRefresh, SwipeRow. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Notification Stack** `notification-stack`: Alerts piled by source: pull a stack open, slide one away. Exports NotificationStack, ChipButton, NotificationCard. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Action Bar** `action-bar`: A row of actions that open under the finger and confirm in place. Exports ActionBar, ActionBarItem. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Region Map** `region-map`: A map in depth whose regions open into their districts. Exports RegionMap. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Charge Status** `charge-status`: Fills to a limit the user drags, and says how long is left. Exports ChargeStatus, ChargeCell, ChargeCurve. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Orbit** `orbit`: Integrations that circle a hub and connect in place. Exports Orbit. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Arc Menu** `arc-menu`: Hold anything and its actions spring out in an arc under the finger. Exports ArcMenu. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Morph Dock** `morph-dock`: A tab bar whose centre button grows into a panel and folds back. Exports MorphDock. Needs react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Pay Slider** `pay-slider`: Slide to pay: copper while the payment runs, then a check. Exports PaySlider. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Patina Card** `patina-card`: A metal card that turns green with age and polishes under a finger. Exports PatinaCard. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-worklets.
- **Guarded Switch** `guarded-switch`: A cover the user has to lift before the button that cannot be undone. Exports GuardedSwitch. Needs react-native-reanimated, react-native-svg.
- **Countdown** `countdown`: The numbers stand in front of what you are waiting for. Pull them open, or wait. Exports Countdown. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Peel** `peel`: An answer whose corner you peel back to see its sources. Exports Peel, SourceRow. Needs @shopify/react-native-skia, react-native-reanimated, react-native-svg.
- **File Clip** `file-clip`: The files of a prompt under a clip: fan them open, pull one out. Exports FileClip. Needs react-native-reanimated, react-native-svg.

## Blocks

- **Kanban** `kanban`: A board of cards the user carries from column to column, and the others make room. Exports Kanban. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Event Calendar** `event-calendar`: Days, weeks and months of events the user moves by hand, and the others make room. Exports EventCalendar. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Timeline** `timeline`: Years of entries the user winds back by hand, and the date counts through the days. Exports Timeline. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Order Tracker** `order-tracker`: A parcel that opens, is taped and travels, and a journey the user can pull back. Exports OrderTracker. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Wizard** `wizard`: A long form as a stack of cards, where every answer stays in sight. Exports Wizard. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **AI Composer** `ai-composer`: The box an assistant is asked in: files, commands, models, and a line for what comes next. Exports AiComposer. Needs react-native-reanimated, react-native-svg, react-native-worklets.
- **AI Thread** `ai-thread`: What you ask rises to the top, and the answer grows into the room under it. Exports AiThread. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **AI Answer** `ai-answer`: Thinking, tools, tables and code, written at the pace you read. Exports AiAnswer. Needs react-native-reanimated, react-native-svg.
- **Agent Ask** `agent-ask`: What an agent may do, and what it can’t know. Exports AgentApproval, AgentQuestions. Needs react-native-reanimated, react-native-svg.
- **Agent Run** `agent-run`: What an agent is doing, step by step, however many there are. Exports AgentRun, RunResult. Needs react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **AI History** `ai-history`: Every conversation, by day, found as you type. Exports AiHistory. Needs react-native-reanimated, react-native-svg.

## Apps

- **Banking** `bank`: A wallet you fan open, a payment you confirm with a passcode, and a receipt that prints. Exports BankScreen, BankProvider, BankRefusal, ActivityView, CardView, HomeView, InsightsView, LockView, ReceiptView, SendAmountView, SendReviewView, SendWhoView, TransactionView. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Flight booking** `flights`: Search, pick a seat in a cabin with depth, pay, and tear your boarding pass. Exports FlightsScreen, FlightsProvider, FlightsRefusal, FlightView, PassView, PayView, ResultsView, SearchView, SeatsView, TravellersView, TripsView. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Shop** `shop`: Turn the product in your hand, fill the bag, pay, and keep the receipt. Exports ShopScreen, ShopProvider, ShopRefusal, AddressView, BagView, BrowseView, DiscoverView, PayView, ProductPage, ReceiptView, SavedView. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Delivery tracking** `delivery`: Follow an order along the road, talk to the courier, and rate it when it lands. Exports DeliveryScreen, DeliveryProvider, DeliveryRefusal, ChatView, DeliveredView, InboxView, OrdersView, OrderView, ReceiptView, TrackingView. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
- **Fitness** `training`: Log a workout on a dial and watch the day's rings close. Exports TrainingScreen, TrainingProvider, TrainingRefusal, LogSheet, ActivityView, DayView, GoalsView, HistoryView, RingView, TodayView, WorkoutView. Needs @shopify/react-native-skia, react-native-gesture-handler, react-native-reanimated, react-native-svg, react-native-worklets.
