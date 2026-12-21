begin;

insert into public.website_pages (page_key, label, path, sort_order)
values ('search', 'Search', '/search.html', 60)
on conflict (page_key) do update
set label = excluded.label,
    path = excluded.path,
    sort_order = excluded.sort_order;

update public.website_sections as sections
set field_definitions = jsonb_set(sections.field_definitions, '{0,translationKey}', '"home.aboutHeading"'::jsonb)
from public.website_pages as pages
where pages.id = sections.page_id
  and pages.page_key = 'home'
  and sections.section_key = 'about';

insert into public.website_sections (page_id, section_key, label, field_definitions, sort_order)
select pages.id, definitions.section_key, definitions.label, definitions.fields::jsonb, definitions.sort_order
from (
  values
    ('site-wide', 'accessibility', 'Accessibility and utility labels', $json$[
      {"key":"submitSearch","translationKey":"common.submitSearch","label":"Submit search label","type":"text","maxLength":160},
      {"key":"toggleNavigation","translationKey":"common.toggleNavigation","label":"Navigation toggle label","type":"text","maxLength":160},
      {"key":"mainNavigation","translationKey":"common.mainNavigation","label":"Main navigation label","type":"text","maxLength":160},
      {"key":"language","translationKey":"common.language","label":"Language selector label","type":"text","maxLength":160},
      {"key":"homeLabel","translationKey":"common.homeLabel","label":"Homepage link label","type":"text","maxLength":160},
      {"key":"logoAlt","translationKey":"common.logoAlt","label":"Logo alternative text","type":"text","maxLength":240},
      {"key":"linkedinAlt","translationKey":"common.linkedinAlt","label":"LinkedIn icon alternative text","type":"text","maxLength":160}
    ]$json$, 30),
    ('site-wide', 'empty-states', 'Empty-content messages', $json$[
      {"key":"noProjectsTitle","translationKey":"publicContent.noProjectsTitle","label":"No Projects heading","type":"text","maxLength":240},
      {"key":"noProjectsBody","translationKey":"publicContent.noProjectsBody","label":"No Projects message","type":"textarea","maxLength":700},
      {"key":"noNewsTitle","translationKey":"publicContent.noNewsTitle","label":"No News heading","type":"text","maxLength":240},
      {"key":"noNewsBody","translationKey":"publicContent.noNewsBody","label":"No News message","type":"textarea","maxLength":700},
      {"key":"noGamesTitle","translationKey":"publicContent.noGamesTitle","label":"No Games heading","type":"text","maxLength":240},
      {"key":"noGamesBody","translationKey":"publicContent.noGamesBody","label":"No Games message","type":"textarea","maxLength":700}
    ]$json$, 40),
    ('site-wide', 'content-labels', 'Project, News, and Game labels', $json$[
      {"key":"playGame","translationKey":"publicContent.playGame","label":"Playable-card label","type":"text","maxLength":160},
      {"key":"playSingle","translationKey":"publicContent.playSingle","label":"Single-game section heading","type":"text","maxLength":160},
      {"key":"playPlural","translationKey":"publicContent.playPlural","label":"Multiple-games section heading","type":"text","maxLength":160},
      {"key":"gallery","translationKey":"publicContent.gallery","label":"Gallery heading","type":"text","maxLength":160},
      {"key":"overview","translationKey":"publicContent.overview","label":"Overview heading","type":"text","maxLength":160},
      {"key":"challenge","translationKey":"publicContent.challenge","label":"Challenge heading","type":"text","maxLength":160},
      {"key":"whatWeDid","translationKey":"publicContent.whatWeDid","label":"What We Did heading","type":"text","maxLength":160},
      {"key":"relatedNews","translationKey":"publicContent.relatedNews","label":"Related News heading","type":"text","maxLength":160},
      {"key":"relatedProjects","translationKey":"publicContent.relatedProjects","label":"Related Projects heading","type":"text","maxLength":160},
      {"key":"project","translationKey":"publicContent.project","label":"Project type label","type":"text","maxLength":120}
    ]$json$, 50),
    ('site-wide', 'gallery-controls', 'Gallery controls and image labels', $json$[
      {"key":"galleryPrevious","translationKey":"publicContent.galleryPrevious","label":"Previous gallery images","type":"text","maxLength":240},
      {"key":"galleryNext","translationKey":"publicContent.galleryNext","label":"Next gallery images","type":"text","maxLength":240},
      {"key":"galleryClose","translationKey":"publicContent.galleryClose","label":"Close gallery","type":"text","maxLength":240},
      {"key":"imagePrevious","translationKey":"publicContent.imagePrevious","label":"Previous image","type":"text","maxLength":240},
      {"key":"imageNext","translationKey":"publicContent.imageNext","label":"Next image","type":"text","maxLength":240},
      {"key":"openGalleryImage","translationKey":"publicContent.openGalleryImage","label":"Open gallery image","type":"text","maxLength":300},
      {"key":"galleryViewer","translationKey":"publicContent.galleryViewer","label":"Gallery viewer label","type":"text","maxLength":300},
      {"key":"galleryImage","translationKey":"publicContent.galleryImage","label":"Gallery image label","type":"text","maxLength":300}
    ]$json$, 60),
    ('site-wide', 'errors', 'Loading and not-found messages', $json$[
      {"key":"loadErrorTitle","translationKey":"publicContent.loadErrorTitle","label":"Load-error heading","type":"text","maxLength":240},
      {"key":"loadErrorBody","translationKey":"publicContent.loadErrorBody","label":"Load-error message","type":"textarea","maxLength":700},
      {"key":"projectNotFoundTitle","translationKey":"publicContent.projectNotFoundTitle","label":"Project-not-found heading","type":"text","maxLength":240},
      {"key":"projectMissingBody","translationKey":"publicContent.projectMissingBody","label":"Missing Project message","type":"textarea","maxLength":700},
      {"key":"projectUnavailableBody","translationKey":"publicContent.projectUnavailableBody","label":"Unavailable Project message","type":"textarea","maxLength":700},
      {"key":"newsNotFoundTitle","translationKey":"publicContent.newsNotFoundTitle","label":"News-not-found heading","type":"text","maxLength":240},
      {"key":"newsMissingBody","translationKey":"publicContent.newsMissingBody","label":"Missing News message","type":"textarea","maxLength":700},
      {"key":"newsUnavailableBody","translationKey":"publicContent.newsUnavailableBody","label":"Unavailable News message","type":"textarea","maxLength":700}
    ]$json$, 70),
    ('site-wide', 'loading', 'Detail-page loading messages', $json$[
      {"key":"loadingProject","translationKey":"detail.loadingProject","label":"Project loading message","type":"text","maxLength":240},
      {"key":"loadingNews","translationKey":"detail.loadingNews","label":"News loading message","type":"text","maxLength":240}
    ]$json$, 80),
    ('site-wide', 'game-player', 'Game player controls', $json$[
      {"key":"fullscreen","translationKey":"gamePage.fullscreen","label":"Fullscreen label","type":"text","maxLength":160},
      {"key":"exitFullscreen","translationKey":"gamePage.exitFullscreen","label":"Exit-fullscreen label","type":"text","maxLength":160}
    ]$json$, 90),
    ('site-wide', 'detail-seo', 'Project, News, and Game SEO', $json$[
      {"key":"projectTitle","translationKey":"meta.projectTitle","label":"Project page title","type":"text","maxLength":240},
      {"key":"projectDescription","translationKey":"meta.projectDescription","label":"Project page description","type":"textarea","maxLength":500},
      {"key":"newsPostTitle","translationKey":"meta.newsPostTitle","label":"News post page title","type":"text","maxLength":240},
      {"key":"newsPostDescription","translationKey":"meta.newsPostDescription","label":"News post page description","type":"textarea","maxLength":500},
      {"key":"chompoTitle","translationKey":"meta.chompoTitle","label":"CHOMPO-CALYPSE page title","type":"text","maxLength":240}
    ]$json$, 100),

    ('home', 'brand-contact', 'Brand, contact, and image labels', $json$[
      {"key":"brandTitle","translationKey":"home.brandTitle","label":"Homepage brand heading","type":"text","maxLength":200},
      {"key":"contactEmail","translationKey":"home.contactEmail","label":"Contact email","type":"text","maxLength":240},
      {"key":"heroImageAlt","translationKey":"home.heroImageAlt","label":"Hero illustration alternative text","type":"textarea","maxLength":500},
      {"key":"featuredLogoAlt","translationKey":"home.featuredLogoAlt","label":"Featured logo alternative text","type":"text","maxLength":240},
      {"key":"mariaImageAlt","translationKey":"home.mariaImageAlt","label":"Maria image alternative text","type":"text","maxLength":240},
      {"key":"ziziImageAlt","translationKey":"home.ziziImageAlt","label":"Zizi image alternative text","type":"text","maxLength":240}
    ]$json$, 70),
    ('home', 'seo', 'Search-engine text', $json$[
      {"key":"title","translationKey":"meta.homeTitle","label":"Browser title","type":"text","maxLength":240},
      {"key":"description","translationKey":"meta.homeDescription","label":"Search description","type":"textarea","maxLength":500}
    ]$json$, 80),

    ('what-we-do', 'accessibility', 'Page accessibility label', $json$[
      {"key":"servicesLabel","translationKey":"whatWeDo.servicesLabel","label":"Services section label","type":"text","maxLength":240}
    ]$json$, 80),
    ('what-we-do', 'seo', 'Search-engine text', $json$[
      {"key":"title","translationKey":"meta.whatWeDoTitle","label":"Browser title","type":"text","maxLength":240},
      {"key":"description","translationKey":"meta.whatWeDoDescription","label":"Search description","type":"textarea","maxLength":500}
    ]$json$, 90),

    ('games', 'loading', 'Loading message', $json$[
      {"key":"message","translationKey":"gamesPage.loading","label":"Loading message","type":"text","maxLength":240}
    ]$json$, 20),
    ('games', 'seo', 'Search-engine text', $json$[
      {"key":"title","translationKey":"meta.gamesTitle","label":"Browser title","type":"text","maxLength":240},
      {"key":"description","translationKey":"meta.gamesDescription","label":"Search description","type":"textarea","maxLength":500}
    ]$json$, 30),

    ('projects', 'loading', 'Loading message', $json$[
      {"key":"message","translationKey":"projectsPage.loading","label":"Loading message","type":"text","maxLength":240}
    ]$json$, 20),
    ('projects', 'seo', 'Search-engine text', $json$[
      {"key":"title","translationKey":"meta.projectsTitle","label":"Browser title","type":"text","maxLength":240},
      {"key":"description","translationKey":"meta.projectsDescription","label":"Search description","type":"textarea","maxLength":500}
    ]$json$, 30),

    ('news', 'loading', 'Loading message', $json$[
      {"key":"message","translationKey":"newsPage.loading","label":"Loading message","type":"text","maxLength":240}
    ]$json$, 20),
    ('news', 'seo', 'Search-engine text', $json$[
      {"key":"title","translationKey":"meta.newsTitle","label":"Browser title","type":"text","maxLength":240},
      {"key":"description","translationKey":"meta.newsDescription","label":"Search description","type":"textarea","maxLength":500}
    ]$json$, 30),

    ('search', 'results', 'Search results', $json$[
      {"key":"title","translationKey":"searchPage.title","label":"Results heading","type":"text","maxLength":240},
      {"key":"noResults","translationKey":"searchPage.noResults","label":"No-results message","type":"text","maxLength":240},
      {"key":"gameType","translationKey":"searchPage.gameType","label":"Game result label","type":"text","maxLength":120},
      {"key":"projectType","translationKey":"searchPage.projectType","label":"Project result label","type":"text","maxLength":120},
      {"key":"newsType","translationKey":"searchPage.newsType","label":"News result label","type":"text","maxLength":120},
      {"key":"gameTerms","translationKey":"searchPage.gameTerms","label":"Game type search terms","type":"text","maxLength":300}
    ]$json$, 10),
    ('search', 'seo', 'Search-engine text', $json$[
      {"key":"title","translationKey":"meta.searchTitle","label":"Browser title","type":"text","maxLength":240},
      {"key":"resultTitle","translationKey":"meta.searchResultTitle","label":"Search-result browser title","type":"text","maxLength":300},
      {"key":"description","translationKey":"meta.searchDescription","label":"Search description","type":"textarea","maxLength":500}
    ]$json$, 20)
) as definitions(page_key, section_key, label, fields, sort_order)
join public.website_pages as pages on pages.page_key = definitions.page_key
on conflict (page_id, section_key) do update
set label = excluded.label,
    field_definitions = excluded.field_definitions,
    sort_order = excluded.sort_order;

insert into public.website_section_localizations as existing (
  section_id,
  locale,
  draft_content,
  published_content,
  draft_updated_at,
  published_at
)
select
  sections.id,
  seed.locale,
  seed.content,
  seed.content,
  now(),
  now()
from (
  values
    ('games', 'hero', 'en', $content${"eyebrow":"Play with purpose","title":"Explore our games","intro":"Different subjects. Different formats. Different ways to play.<br>Explore the games we’ve found along the way."}$content$::jsonb),
    ('games', 'hero', 'ka', $content${"eyebrow":"ითამაშეთ მიზნისთვის","title":"აღმოაჩინეთ ჩვენი თამაშები","intro":"სხვადასხვა თემა. სხვადასხვა ფორმატი. თამაშის სხვადასხვა გზა.<br>გაეცანით თამაშებს, რომლებიც ამ გზაზე ვიპოვეთ."}$content$::jsonb),
    ('games', 'loading', 'en', $content${"message":"Loading games…"}$content$::jsonb),
    ('games', 'loading', 'ka', $content${"message":"თამაშები იტვირთება…"}$content$::jsonb),
    ('games', 'seo', 'en', $content${"title":"Games – RippleGames","description":"Explore games created by RippleGames."}$content$::jsonb),
    ('games', 'seo', 'ka', $content${"title":"თამაშები – RippleGames","description":"გაეცანით RippleGames-ის შექმნილ თამაშებს."}$content$::jsonb),
    ('home', 'about', 'en', $content${"opening":"Some ideas want to be explained. Others would much rather be played.","heading":"About Us","body":"At RippleGames, we look for the game hiding inside a subject, a story, an event, or a problem. Sometimes it becomes a board game. Sometimes it lives on a screen. Sometimes it takes over a room and gets people moving, talking, competing, or conspiring.","approach":"We start with what you want people to experience and build from there.","closing":"Because not every idea needs another presentation. Some are better when you step inside them."}$content$::jsonb),
    ('home', 'about', 'ka', $content${"opening":"ზოგ იდეას ახსნა სურს. ზოგს კი ურჩევნია, ითამაშონ.","heading":"ჩვენ შესახებ","body":"RippleGames-ში ვეძებთ თამაშს, რომელიც თემაში, ისტორიაში, ღონისძიებაში ან პრობლემაში იმალება. ზოგჯერ ის სამაგიდო თამაშად იქცევა. ზოგჯერ ეკრანზე ცხოვრობს. ზოგჯერ კი მთელ ოთახს იპყრობს და ადამიანებს მოძრაობას, საუბარს, შეჯიბრებას ან შეთქმულების დაგეგმვას აიძულებს.","approach":"ვიწყებთ იმით, თუ რა გამოცდილება გინდათ მიიღონ ადამიანებმა, და დანარჩენს ამაზე ვაშენებთ.","closing":"რადგან ყველა იდეას კიდევ ერთი პრეზენტაცია არ სჭირდება. ზოგი უკეთესია, როცა მასში თავად შედიხართ."}$content$::jsonb),
    ('home', 'brand-contact', 'en', $content${"brandTitle":"RIPPLE GAMES","contactEmail":"ripplegamesltd@gmail.com","heroImageAlt":"A stylized orange creature partially submerged in water, creating ripples.","featuredLogoAlt":"UNDP Georgia Accelerator Lab","mariaImageAlt":"Maria Tarielashvili","ziziImageAlt":"Zizi Nishnianidze"}$content$::jsonb),
    ('home', 'brand-contact', 'ka', $content${"brandTitle":"RIPPLE GAMES","contactEmail":"ripplegamesltd@gmail.com","heroImageAlt":"სტილიზებული ნარინჯისფერი არსება წყალში, რომელიც ტალღებს ქმნის.","featuredLogoAlt":"UNDP Georgia Accelerator Lab","mariaImageAlt":"Maria Tarielashvili","ziziImageAlt":"Zizi Nishnianidze"}$content$::jsonb),
    ('home', 'featured-game', 'en', $content${"title":"CHOMPO-CALYPSE","description":"Defeat Chompo and save the city from the growing tide of e-waste!","playLabel":"PLAY"}$content$::jsonb),
    ('home', 'featured-game', 'ka', $content${"title":"CHOMPO-CALYPSE","description":"დაამარცხეთ ჩომპო და გადაარჩინეთ ქალაქი ელექტრონული ნარჩენების მზარდი ტალღისგან!","playLabel":"ითამაშე"}$content$::jsonb),
    ('home', 'hero', 'en', $content${"intro":"Hi, we’re RippleGames. And we know a thing or two about making ripples. We create games and interactive experiences around ideas worth exploring.","invitation":"Have something you want people to understand, experience, or engage with? Bring it to us.","hook":"We’ll find the game in it."}$content$::jsonb),
    ('home', 'hero', 'ka', $content${"intro":"გამარჯობა, ჩვენ RippleGames ვართ. და ტალღების აგორებაზე ერთი-ორი რამ ნამდვილად ვიცით. ვქმნით თამაშებსა და ინტერაქტიულ გამოცდილებებს იდეების გარშემო, რომელთა გამოკვლევაც ღირს.","invitation":"გაქვთ რამე, რაც გინდათ, ადამიანებმა გაიგონ, გამოსცადონ ან მასში ჩაერთონ? მოგვიტანეთ.","hook":"ჩვენ მასში დამალულ თამაშს ვიპოვით."}$content$::jsonb),
    ('home', 'latest-news', 'en', $content${"heading":"LATEST NEWS","loading":"Loading latest news…","viewAll":"View all news"}$content$::jsonb),
    ('home', 'latest-news', 'ka', $content${"heading":"უახლესი სიახლეები","loading":"იტვირთება უახლესი სიახლეები…","viewAll":"ყველა სიახლის ნახვა"}$content$::jsonb),
    ('home', 'seo', 'en', $content${"title":"RippleGames — Games & Interactive Experiences","description":"RippleGames creates games and interactive experiences around ideas worth exploring."}$content$::jsonb),
    ('home', 'seo', 'ka', $content${"title":"RippleGames — თამაშები და ინტერაქტიული გამოცდილებები","description":"RippleGames ქმნის თამაშებსა და ინტერაქტიულ გამოცდილებებს იდეების გარშემო, რომელთა გამოკვლევაც ღირს."}$content$::jsonb),
    ('home', 'team', 'en', $content${"heading":"MEET THE TEAM","mariaName":"MARIA TARIELASHVILI","mariaRole":"Co-founder | Junior Dragon Slayer","ziziName":"ZIZI NISHNIANIDZE","ziziRole":"Co-founder | Amateur Oracle"}$content$::jsonb),
    ('home', 'team', 'ka', $content${"heading":"გაიცანით გუნდი","mariaName":"MARIA TARIELASHVILI","mariaRole":"თანადამფუძნებელი | დამწყები დრაკონებზე მონადირე","ziziName":"ZIZI NISHNIANIDZE","ziziRole":"თანადამფუძნებელი | მოყვარული ორაკული"}$content$::jsonb),
    ('home', 'what-we-do-teaser', 'en', $content${"categories":"Events & activations · Custom games · Learning experiences · Interactive installations","linkLabel":"See what we do"}$content$::jsonb),
    ('home', 'what-we-do-teaser', 'ka', $content${"categories":"ღონისძიებები და აქტივაციები · სპეციალურად შექმნილი თამაშები · სასწავლო გამოცდილებები · ინტერაქტიული ინსტალაციები","linkLabel":"ნახეთ, რას ვაკეთებთ"}$content$::jsonb),
    ('news', 'hero', 'en', $content${"eyebrow":"Stories & updates","title":"News","intro":"Activities, events, launches, and stories from RippleGames and the projects connected to them."}$content$::jsonb),
    ('news', 'hero', 'ka', $content${"eyebrow":"ამბები და სიახლეები","title":"სიახლეები","intro":"RippleGames-ისა და მასთან დაკავშირებული პროექტების აქტივობები, ღონისძიებები, გაშვებები და ამბები."}$content$::jsonb),
    ('news', 'loading', 'en', $content${"message":"Loading News…"}$content$::jsonb),
    ('news', 'loading', 'ka', $content${"message":"სიახლეები იტვირთება…"}$content$::jsonb),
    ('news', 'seo', 'en', $content${"title":"News – RippleGames","description":"News and updates from RippleGames."}$content$::jsonb),
    ('news', 'seo', 'ka', $content${"title":"სიახლეები – RippleGames","description":"RippleGames-ის სიახლეები და განახლებები."}$content$::jsonb),
    ('projects', 'hero', 'en', $content${"title":"Projects","intro":"Explore individual works within RippleGames’ broader partnerships and engagements."}$content$::jsonb),
    ('projects', 'hero', 'ka', $content${"title":"პროექტები","intro":"გაეცანით RippleGames-ის ფართო პარტნიორობებისა და თანამშრომლობების ფარგლებში შექმნილ ნამუშევრებს."}$content$::jsonb),
    ('projects', 'loading', 'en', $content${"message":"Loading Projects…"}$content$::jsonb),
    ('projects', 'loading', 'ka', $content${"message":"პროექტები იტვირთება…"}$content$::jsonb),
    ('projects', 'seo', 'en', $content${"title":"Projects – RippleGames","description":"Explore RippleGames projects grouped by engagement."}$content$::jsonb),
    ('projects', 'seo', 'ka', $content${"title":"პროექტები – RippleGames","description":"გაეცანით RippleGames-ის პროექტებს პარტნიორობებისა და თანამშრომლობების მიხედვით."}$content$::jsonb),
    ('search', 'results', 'en', $content${"title":"SEARCH RESULT FOR","noResults":"No results found.","gameType":"GAME","projectType":"PROJECT","newsType":"NEWS","gameTerms":"game,games"}$content$::jsonb),
    ('search', 'results', 'ka', $content${"title":"ძიების შედეგი","noResults":"შედეგები ვერ მოიძებნა.","gameType":"თამაში","projectType":"პროექტი","newsType":"სიახლე","gameTerms":"თამაში,თამაშები"}$content$::jsonb),
    ('search', 'seo', 'en', $content${"title":"Search – RippleGames","resultTitle":"Search: {query} – RippleGames","description":"Search RippleGames games, projects, and news."}$content$::jsonb),
    ('search', 'seo', 'ka', $content${"title":"ძიება – RippleGames","resultTitle":"ძიება: {query} – RippleGames","description":"მოძებნეთ RippleGames-ის თამაშები, პროექტები და სიახლეები."}$content$::jsonb),
    ('site-wide', 'accessibility', 'en', $content${"submitSearch":"Submit search","toggleNavigation":"Toggle navigation","mainNavigation":"Main navigation","language":"Language","homeLabel":"RippleGames home","logoAlt":"RippleGames logo","linkedinAlt":"LinkedIn"}$content$::jsonb),
    ('site-wide', 'accessibility', 'ka', $content${"submitSearch":"ძიების დაწყება","toggleNavigation":"ნავიგაციის გახსნა ან დახურვა","mainNavigation":"მთავარი ნავიგაცია","language":"ენა","homeLabel":"RippleGames-ის მთავარი გვერდი","logoAlt":"RippleGames-ის ლოგო","linkedinAlt":"LinkedIn"}$content$::jsonb),
    ('site-wide', 'contact', 'en', $content${"heading":"CONTACT US:"}$content$::jsonb),
    ('site-wide', 'contact', 'ka', $content${"heading":"დაგვიკავშირდით:"}$content$::jsonb),
    ('site-wide', 'content-labels', 'en', $content${"playGame":"▶ PLAY GAME","playSingle":"Play the Game","playPlural":"Play the Games","gallery":"Gallery","overview":"Overview","challenge":"The Challenge","whatWeDid":"What We Did","relatedNews":"Related News","relatedProjects":"Related Projects","project":"Project"}$content$::jsonb),
    ('site-wide', 'content-labels', 'ka', $content${"playGame":"▶ ითამაშე","playSingle":"ითამაშეთ თამაში","playPlural":"ითამაშეთ თამაშები","gallery":"გალერეა","overview":"მიმოხილვა","challenge":"გამოწვევა","whatWeDid":"რა გავაკეთეთ","relatedNews":"დაკავშირებული სიახლეები","relatedProjects":"დაკავშირებული პროექტები","project":"პროექტი"}$content$::jsonb),
    ('site-wide', 'detail-seo', 'en', $content${"projectTitle":"Project – RippleGames","projectDescription":"A RippleGames project.","newsPostTitle":"News – RippleGames","newsPostDescription":"News from RippleGames.","chompoTitle":"CHOMPO-CALYPSE – RippleGames"}$content$::jsonb),
    ('site-wide', 'detail-seo', 'ka', $content${"projectTitle":"პროექტი – RippleGames","projectDescription":"RippleGames-ის პროექტი.","newsPostTitle":"სიახლე – RippleGames","newsPostDescription":"RippleGames-ის სიახლე.","chompoTitle":"CHOMPO-CALYPSE – RippleGames"}$content$::jsonb),
    ('site-wide', 'empty-states', 'en', $content${"noProjectsTitle":"No published projects yet","noProjectsBody":"Published Projects will appear here.","noNewsTitle":"No published news yet","noNewsBody":"Published News posts will appear here.","noGamesTitle":"No active games yet","noGamesBody":"Published games will appear here."}$content$::jsonb),
    ('site-wide', 'empty-states', 'ka', $content${"noProjectsTitle":"გამოქვეყნებული პროექტები ჯერ არ არის","noProjectsBody":"გამოქვეყნებული პროექტები აქ გამოჩნდება.","noNewsTitle":"გამოქვეყნებული სიახლეები ჯერ არ არის","noNewsBody":"გამოქვეყნებული სიახლეები აქ გამოჩნდება.","noGamesTitle":"აქტიური თამაშები ჯერ არ არის","noGamesBody":"გამოქვეყნებული თამაშები აქ გამოჩნდება."}$content$::jsonb),
    ('site-wide', 'errors', 'en', $content${"loadErrorTitle":"Unable to load content","loadErrorBody":"Content could not be loaded. Please try again later.","projectNotFoundTitle":"Project not found","projectMissingBody":"Return to the Projects page to browse published work.","projectUnavailableBody":"This Project does not exist or is not published.","newsNotFoundTitle":"News post not found","newsMissingBody":"Return to the News page to browse published posts.","newsUnavailableBody":"This News post does not exist or is not published."}$content$::jsonb),
    ('site-wide', 'errors', 'ka', $content${"loadErrorTitle":"კონტენტის ჩატვირთვა ვერ მოხერხდა","loadErrorBody":"კონტენტი ვერ ჩაიტვირთა. გთხოვთ, მოგვიანებით სცადოთ.","projectNotFoundTitle":"პროექტი ვერ მოიძებნა","projectMissingBody":"გამოქვეყნებული ნამუშევრების სანახავად დაბრუნდით პროექტების გვერდზე.","projectUnavailableBody":"ეს პროექტი არ არსებობს ან გამოქვეყნებული არ არის.","newsNotFoundTitle":"სიახლე ვერ მოიძებნა","newsMissingBody":"გამოქვეყნებული სიახლეების სანახავად დაბრუნდით სიახლეების გვერდზე.","newsUnavailableBody":"ეს სიახლე არ არსებობს ან გამოქვეყნებული არ არის."}$content$::jsonb),
    ('site-wide', 'gallery-controls', 'en', $content${"galleryPrevious":"Previous gallery images","galleryNext":"Next gallery images","galleryClose":"Close gallery","imagePrevious":"Previous image","imageNext":"Next image","openGalleryImage":"Open gallery image {number}","galleryViewer":"{title} gallery image viewer","galleryImage":"{title} gallery image {number}"}$content$::jsonb),
    ('site-wide', 'gallery-controls', 'ka', $content${"galleryPrevious":"გალერეის წინა სურათები","galleryNext":"გალერეის შემდეგი სურათები","galleryClose":"გალერეის დახურვა","imagePrevious":"წინა სურათი","imageNext":"შემდეგი სურათი","openGalleryImage":"გალერეის სურათის გახსნა: {number}","galleryViewer":"{title}-ის გალერეის სურათების ნახვა","galleryImage":"{title}-ის გალერეის სურათი {number}"}$content$::jsonb),
    ('site-wide', 'game-player', 'en', $content${"fullscreen":"Fullscreen","exitFullscreen":"Exit Fullscreen"}$content$::jsonb),
    ('site-wide', 'game-player', 'ka', $content${"fullscreen":"სრულ ეკრანზე","exitFullscreen":"სრული ეკრანიდან გამოსვლა"}$content$::jsonb),
    ('site-wide', 'loading', 'en', $content${"loadingProject":"Loading Project…","loadingNews":"Loading News…"}$content$::jsonb),
    ('site-wide', 'loading', 'ka', $content${"loadingProject":"პროექტი იტვირთება…","loadingNews":"სიახლე იტვირთება…"}$content$::jsonb),
    ('site-wide', 'navigation', 'en', $content${"aboutUs":"About Us","whatWeDo":"What We Do","games":"Games","projects":"Projects","news":"News","contact":"Contact","search":"Search"}$content$::jsonb),
    ('site-wide', 'navigation', 'ka', $content${"aboutUs":"ჩვენ შესახებ","whatWeDo":"რას ვაკეთებთ","games":"თამაშები","projects":"პროექტები","news":"სიახლეები","contact":"კონტაქტი","search":"ძიება"}$content$::jsonb),
    ('what-we-do', 'accessibility', 'en', $content${"servicesLabel":"What RippleGames can create"}$content$::jsonb),
    ('what-we-do', 'accessibility', 'ka', $content${"servicesLabel":"რისი შექმნა შეუძლია RippleGames-ს"}$content$::jsonb),
    ('what-we-do', 'board-games', 'en', $content${"title":"Board & physical games","body":"Need something people can gather around? We design custom tabletop and physical games for education, communication, training, events or simply for the joy of having a game built around your world."}$content$::jsonb),
    ('what-we-do', 'board-games', 'ka', $content${"title":"სამაგიდო და ფიზიკური თამაშები","body":"გჭირდებათ რამე, რის გარშემოც ადამიანები შეიკრიბებიან? ვქმნით ინდივიდუალურ სამაგიდო და ფიზიკურ თამაშებს განათლებისთვის, კომუნიკაციისთვის, ტრენინგისთვის, ღონისძიებებისთვის ან უბრალოდ იმისთვის, რომ თქვენი სამყაროს გარშემო შექმნილი თამაში გქონდეთ."}$content$::jsonb),
    ('what-we-do', 'closing', 'en', $content${"title":"Something else entirely?","body":"Even better. We’re not attached to a format.","prompt":"Tell us what you want people to <strong>do, feel, understand, or remember.</strong>","signature":"We’ll find the game in it."}$content$::jsonb),
    ('what-we-do', 'closing', 'ka', $content${"title":"სრულიად განსხვავებული რამ?","body":"მით უკეთესი. კონკრეტულ ფორმატზე მიჯაჭვულები არ ვართ.","prompt":"გვითხარით, რა გინდათ, რომ ადამიანებმა <strong>გააკეთონ, იგრძნონ, გაიგონ ან დაიმახსოვრონ.</strong>","signature":"ჩვენ მასში დამალულ თამაშს ვიპოვით."}$content$::jsonb),
    ('what-we-do', 'digital-games', 'en', $content${"title":"Digital games & gamified products","body":"Standalone web and mobile games, campaign experiences, or game mechanics built into an existing product. Small or ambitious, depending on what the idea calls for."}$content$::jsonb),
    ('what-we-do', 'digital-games', 'ka', $content${"title":"ციფრული თამაშები და გეიმიფიცირებული პროდუქტები","body":"დამოუკიდებელი ვებ და მობილური თამაშები, კამპანიის გამოცდილებები ან უკვე არსებულ პროდუქტში ჩაშენებული თამაშის მექანიკები. მცირე ან ამბიციური — იმის მიხედვით, თუ რას მოითხოვს იდეა."}$content$::jsonb),
    ('what-we-do', 'events', 'en', $content${"title":"Events & activations","body":"Give people a reason to stop, join in, and stay. We create interactive games and experiences for festivals, conferences, exhibitions, brand activations, networking events, and corporate gatherings."}$content$::jsonb),
    ('what-we-do', 'events', 'ka', $content${"title":"ღონისძიებები და აქტივაციები","body":"მიეცით ადამიანებს მიზეზი, გაჩერდნენ, ჩაერთონ და დარჩნენ. ვქმნით ინტერაქტიულ თამაშებსა და გამოცდილებებს ფესტივალებისთვის, კონფერენციებისთვის, გამოფენებისთვის, ბრენდული აქტივაციებისთვის, ნეთვორქინგ ღონისძიებებისა და კორპორაციული შეკრებებისთვის."}$content$::jsonb),
    ('what-we-do', 'introduction', 'en', $content${"title":"What can we make together?","goal":"You don’t need to come to us with a game idea. Come with a goal.","examples":"You might want more people to stop at your event booth. Make a difficult subject click. Give your team a training session they’ll actually remember. Get strangers talking at a networking event. Or create something people simply haven’t experienced before.","fit":"We’ll figure out where the game fits and what form it should take."}$content$::jsonb),
    ('what-we-do', 'introduction', 'ka', $content${"title":"რისი შექმნა შეგვიძლია ერთად?","goal":"არ არის აუცილებელი, ჩვენთან თამაშის იდეით მოხვიდეთ. მოგვმართეთ მიზნით.","examples":"შეიძლება გინდოდეთ, რომ თქვენს ღონისძიების სტენდთან მეტი ადამიანი გაჩერდეს. რთული თემა გასაგები გახდეს. თქვენს გუნდს ჩაუტარდეს ტრენინგი, რომელიც ნამდვილად დაამახსოვრდებათ. უცნობებმა ნეთვორქინგ ღონისძიებაზე საუბარი დაიწყონ. ან შეიქმნას რამე, რაც ადამიანებს აქამდე არასდროს გამოუცდიათ.","fit":"ჩვენ გავარკვევთ, სად არის თამაშის ადგილი და რა ფორმა უნდა მიიღოს მან."}$content$::jsonb),
    ('what-we-do', 'learning', 'en', $content${"title":"Learning & communication","body":"When something matters, people should do more than hear about it. We create experiences around subjects, systems, campaigns, and ideas that you want people to understand, discuss, and remember."}$content$::jsonb),
    ('what-we-do', 'learning', 'ka', $content${"title":"სწავლება და კომუნიკაცია","body":"როცა რაღაც მნიშვნელოვანია, ადამიანებმა მის შესახებ მხოლოდ კი არ უნდა მოისმინონ, არამედ თავადაც უნდა იმოქმედონ. ვქმნით გამოცდილებებს თემების, სისტემების, კამპანიებისა და იდეების გარშემო, რომლებიც გინდათ, ადამიანებმა გაიგონ, განიხილონ და დაიმახსოვრონ."}$content$::jsonb),
    ('what-we-do', 'seo', 'en', $content${"title":"What We Do – RippleGames","description":"Custom games, learning experiences, events, activations, and interactive installations by RippleGames."}$content$::jsonb),
    ('what-we-do', 'seo', 'ka', $content${"title":"რას ვაკეთებთ – RippleGames","description":"RippleGames-ის სპეციალურად შექმნილი თამაშები, სასწავლო გამოცდილებები, ღონისძიებები, აქტივაციები და ინტერაქტიული ინსტალაციები."}$content$::jsonb),
    ('what-we-do', 'team-experiences', 'en', $content${"title":"Team & group experiences","body":"Skip the standard team-building exercise. We create games for workshops, training, networking, internal events, and groups that need to learn, connect, collaborate or compete a little."}$content$::jsonb),
    ('what-we-do', 'team-experiences', 'ka', $content${"title":"გუნდური და ჯგუფური გამოცდილებები","body":"დაივიწყეთ სტანდარტული გუნდური სავარჯიშო. ვქმნით თამაშებს ვორქშოფებისთვის, ტრენინგისთვის, ნეთვორქინგისთვის, შიდა ღონისძიებებისა და ჯგუფებისთვის, რომლებსაც სწავლა, დაკავშირება, თანამშრომლობა ან მცირედი შეჯიბრი სჭირდებათ."}$content$::jsonb)
) as seed(page_key, section_key, locale, content)
join public.website_pages as pages
  on pages.page_key = seed.page_key
join public.website_sections as sections
  on sections.page_id = pages.id
 and sections.section_key = seed.section_key
on conflict (section_id, locale) do update
set draft_content = excluded.draft_content || existing.draft_content,
    published_content = case
      when existing.published_content is null then null
      else excluded.published_content || existing.published_content
    end;

commit;
