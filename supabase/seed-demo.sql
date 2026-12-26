-- Données de DÉMONSTRATION (titres et prix fictifs), effacées par reset-test-data.sql.
INSERT INTO public.products (sku,title,slug,description,category,price_xaf,price_usd,stock_quantity,is_digital) VALUES
 ('DEMO-LIV','[Démo] Livre de cuisine vivante','demo-ouvrage','Fiche de démonstration.','livre',10000,18,20,false),
 ('DEMO-NUM','[Démo] Guide numérique','demo-modeles','Fiche de démonstration.','guide_numerique',15000,27,0,true),
 ('DEMO-PAC','[Démo] Panier alimentation vivante','demo-pack','Fiche de démonstration.','alimentation',100000,180,5,false),
 ('DEMO-EQU','[Démo] Infusion de plantes','demo-equipement','Fiche de démonstration.','plantes',50000,90,3,false);
INSERT INTO public.academy_courses (title,slug,summary,instructor_name,level,price_xaf,is_published) VALUES
 ('[Démo] Niveau 1','demo-niveau-1','Cours de démonstration gratuit.','Équipe LFD','niveau_1',0,true),
 ('[Démo] Niveau 2','demo-niveau-2','Cours de démonstration payant.','Équipe LFD','niveau_2',50000,true);
INSERT INTO public.live_seminars_events (title,slug,event_type,description,start_time,end_time,location_or_platform,ticket_price_xaf,max_capacity) VALUES
 ('[Démo] Séminaire en ligne','demo-seminaire','seminaire_en_ligne','Événement de démonstration.',now()+interval '20 days',now()+interval '20 days 2 hours','En ligne',0,100),
 ('[Démo] Conférence','demo-conference','conference_presentiel','Événement de démonstration.',now()+interval '40 days',now()+interval '40 days 5 hours','Yaoundé',25000,2);
