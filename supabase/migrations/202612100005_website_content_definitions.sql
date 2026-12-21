begin;

insert into public.website_pages (page_key, label, path, sort_order)
values
  ('site-wide', 'Site-wide', '*', 0),
  ('home', 'Homepage', '/', 10),
  ('what-we-do', 'What We Do', '/what-we-do.html', 20),
  ('games', 'Games', '/games.html', 30),
  ('projects', 'Projects', '/projects.html', 40),
  ('news', 'News', '/news.html', 50)
on conflict (page_key) do update
set label = excluded.label,
    path = excluded.path,
    sort_order = excluded.sort_order;

insert into public.website_sections (page_id, section_key, label, field_definitions, sort_order)
select pages.id, definitions.section_key, definitions.label, definitions.fields::jsonb, definitions.sort_order
from (
  values
    ('site-wide', 'navigation', 'Main navigation', $json$[
      {"key":"aboutUs","translationKey":"common.aboutUs","label":"About Us label","type":"text","required":true,"maxLength":80},
      {"key":"whatWeDo","translationKey":"common.whatWeDo","label":"What We Do label","type":"text","required":true,"maxLength":80},
      {"key":"games","translationKey":"common.games","label":"Games label","type":"text","required":true,"maxLength":80},
      {"key":"projects","translationKey":"common.projects","label":"Projects label","type":"text","required":true,"maxLength":80},
      {"key":"news","translationKey":"common.news","label":"News label","type":"text","required":true,"maxLength":80},
      {"key":"contact","translationKey":"common.contact","label":"Contact label","type":"text","required":true,"maxLength":80},
      {"key":"search","translationKey":"common.search","label":"Search label","type":"text","required":true,"maxLength":80}
    ]$json$, 10),
    ('site-wide', 'contact', 'Contact footer', $json$[
      {"key":"heading","translationKey":"home.contactUs","label":"Heading","type":"text","required":true,"maxLength":120}
    ]$json$, 20),

    ('home', 'hero', 'Hero introduction', $json$[
      {"key":"intro","translationKey":"home.heroIntro","label":"Introduction","type":"textarea","required":true,"maxLength":1200},
      {"key":"invitation","translationKey":"home.heroInvitation","label":"Invitation","type":"textarea","required":true,"maxLength":800},
      {"key":"hook","translationKey":"home.hook","label":"Closing line","type":"text","required":true,"maxLength":200}
    ]$json$, 10),
    ('home', 'what-we-do-teaser', 'What We Do teaser', $json$[
      {"key":"categories","translationKey":"home.teaser","label":"Categories","type":"textarea","required":true,"maxLength":500},
      {"key":"linkLabel","translationKey":"home.seeWhatWeDo","label":"Link label","type":"text","required":true,"maxLength":120}
    ]$json$, 20),
    ('home', 'featured-game', 'Featured game', $json$[
      {"key":"title","translationKey":"home.featuredTitle","label":"Game title","type":"text","required":true,"maxLength":160},
      {"key":"description","translationKey":"home.featuredDescription","label":"Description","type":"textarea","required":true,"maxLength":600},
      {"key":"playLabel","translationKey":"home.play","label":"Play button label","type":"text","required":true,"maxLength":80}
    ]$json$, 30),
    ('home', 'latest-news', 'Latest News', $json$[
      {"key":"heading","translationKey":"home.latestNews","label":"Heading","type":"text","required":true,"maxLength":120},
      {"key":"loading","translationKey":"home.loadingLatestNews","label":"Loading message","type":"text","required":true,"maxLength":160},
      {"key":"viewAll","translationKey":"home.viewAllNews","label":"View-all link","type":"text","required":true,"maxLength":120}
    ]$json$, 40),
    ('home', 'about', 'About Us', $json$[
      {"key":"heading","translationKey":"home.aboutHeading","label":"Heading","type":"text","required":true,"maxLength":120},
      {"key":"opening","translationKey":"home.aboutOpening","label":"Opening","type":"textarea","required":true,"maxLength":700},
      {"key":"body","translationKey":"home.aboutBody","label":"Main text","type":"textarea","required":true,"maxLength":1800},
      {"key":"approach","translationKey":"home.aboutApproach","label":"Approach","type":"textarea","required":true,"maxLength":700},
      {"key":"closing","translationKey":"home.aboutClosing","label":"Closing","type":"textarea","required":true,"maxLength":700}
    ]$json$, 50),
    ('home', 'team', 'Team', $json$[
      {"key":"heading","translationKey":"home.meetTeam","label":"Heading","type":"text","required":true,"maxLength":120},
      {"key":"mariaName","translationKey":"home.mariaName","label":"Maria’s name","type":"text","required":true,"maxLength":160},
      {"key":"mariaRole","translationKey":"home.mariaRole","label":"Maria’s role","type":"text","required":true,"maxLength":240},
      {"key":"ziziName","translationKey":"home.ziziName","label":"Zizi’s name","type":"text","required":true,"maxLength":160},
      {"key":"ziziRole","translationKey":"home.ziziRole","label":"Zizi’s role","type":"text","required":true,"maxLength":240}
    ]$json$, 60),

    ('what-we-do', 'introduction', 'Introduction', $json$[
      {"key":"title","translationKey":"whatWeDo.title","label":"Page heading","type":"text","required":true,"maxLength":200},
      {"key":"goal","translationKey":"whatWeDo.introGoal","label":"Opening","type":"textarea","required":true,"maxLength":700},
      {"key":"examples","translationKey":"whatWeDo.introExamples","label":"Examples","type":"textarea","required":true,"maxLength":1800},
      {"key":"fit","translationKey":"whatWeDo.introFit","label":"Closing","type":"textarea","required":true,"maxLength":700}
    ]$json$, 10),
    ('what-we-do', 'events', 'Events & activations', $json$[
      {"key":"title","translationKey":"whatWeDo.eventsTitle","label":"Heading","type":"text","required":true,"maxLength":200},
      {"key":"body","translationKey":"whatWeDo.eventsBody","label":"Text","type":"textarea","required":true,"maxLength":1500}
    ]$json$, 20),
    ('what-we-do', 'learning', 'Learning & communication', $json$[
      {"key":"title","translationKey":"whatWeDo.learningTitle","label":"Heading","type":"text","required":true,"maxLength":200},
      {"key":"body","translationKey":"whatWeDo.learningBody","label":"Text","type":"textarea","required":true,"maxLength":1500}
    ]$json$, 30),
    ('what-we-do', 'board-games', 'Board & physical games', $json$[
      {"key":"title","translationKey":"whatWeDo.boardTitle","label":"Heading","type":"text","required":true,"maxLength":200},
      {"key":"body","translationKey":"whatWeDo.boardBody","label":"Text","type":"textarea","required":true,"maxLength":1500}
    ]$json$, 40),
    ('what-we-do', 'digital-games', 'Digital games & gamified products', $json$[
      {"key":"title","translationKey":"whatWeDo.digitalTitle","label":"Heading","type":"text","required":true,"maxLength":200},
      {"key":"body","translationKey":"whatWeDo.digitalBody","label":"Text","type":"textarea","required":true,"maxLength":1500}
    ]$json$, 50),
    ('what-we-do', 'team-experiences', 'Team & group experiences', $json$[
      {"key":"title","translationKey":"whatWeDo.teamTitle","label":"Heading","type":"text","required":true,"maxLength":200},
      {"key":"body","translationKey":"whatWeDo.teamBody","label":"Text","type":"textarea","required":true,"maxLength":1500}
    ]$json$, 60),
    ('what-we-do', 'closing', 'Closing call to action', $json$[
      {"key":"title","translationKey":"whatWeDo.otherTitle","label":"Heading","type":"text","required":true,"maxLength":200},
      {"key":"body","translationKey":"whatWeDo.otherBody","label":"Text","type":"textarea","required":true,"maxLength":800},
      {"key":"prompt","translationKey":"whatWeDo.finalPrompt","label":"Final prompt","type":"richtext","required":true,"maxLength":1200},
      {"key":"signature","translationKey":"whatWeDo.signature","label":"Signature line","type":"text","required":true,"maxLength":300}
    ]$json$, 70),

    ('games', 'hero', 'Page introduction', $json$[
      {"key":"eyebrow","translationKey":"gamesPage.eyebrow","label":"Eyebrow","type":"text","required":true,"maxLength":120},
      {"key":"title","translationKey":"gamesPage.title","label":"Page heading","type":"text","required":true,"maxLength":200},
      {"key":"intro","translationKey":"gamesPage.intro","label":"Introduction","type":"richtext","required":true,"maxLength":1200}
    ]$json$, 10),
    ('projects', 'hero', 'Page introduction', $json$[
      {"key":"title","translationKey":"projectsPage.title","label":"Page heading","type":"text","required":true,"maxLength":200},
      {"key":"intro","translationKey":"projectsPage.intro","label":"Introduction","type":"textarea","required":true,"maxLength":1200}
    ]$json$, 10),
    ('news', 'hero', 'Page introduction', $json$[
      {"key":"eyebrow","translationKey":"newsPage.eyebrow","label":"Eyebrow","type":"text","required":true,"maxLength":120},
      {"key":"title","translationKey":"newsPage.title","label":"Page heading","type":"text","required":true,"maxLength":200},
      {"key":"intro","translationKey":"newsPage.intro","label":"Introduction","type":"textarea","required":true,"maxLength":1200}
    ]$json$, 10)
) as definitions(page_key, section_key, label, fields, sort_order)
join public.website_pages as pages on pages.page_key = definitions.page_key
on conflict (page_id, section_key) do update
set label = excluded.label,
    field_definitions = excluded.field_definitions,
    sort_order = excluded.sort_order;

commit;
