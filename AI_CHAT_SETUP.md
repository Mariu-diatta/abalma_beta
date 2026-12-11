# Intégration IA du chat Abalma

## Fonctionnalités
- Le bouton **Analyse IA** analyse les messages d'une room et enregistre le résumé, les conseils au fournisseur et les prochaines actions dans `AiAnalyseChat`.
- Les analyses sont associées à la room et réutilisées par la liste existante `ai-analyse-chat/`.
- Les articles suggérés proviennent du catalogue actif existant. Les suggestions sont actualisées lors du chargement de la conversation et lorsque le nombre de messages évolue.
- L'API vérifie que l'utilisateur connecté participe à la conversation. La liste des analyses est filtrée sur les rooms accessibles à l'utilisateur.

## Configuration du backend
Définir `OPENAI_API_KEY` dans les variables d'environnement du serveur (ne jamais la placer dans React ou dans le dépôt). Optionnel : `OPENAI_CHAT_MODEL=gpt-4o-mini`.
Sans clé, le endpoint retourne un résumé de secours et les articles trouvés dans le catalogue, mais pas de véritable génération IA.

## Endpoint
`POST /chat/ai-analysis/` (authentification existante)
```json
{ "room_id": 123, "mode": "analysis" }
```
`mode: "suggestions"` retourne uniquement les produits du catalogue correspondant aux termes de la discussion. Le mode `analysis` enregistre l'analyse et retourne aussi les suggestions.

## Déploiement
- Backend : installer les dépendances habituelles (le paquet `openai` est déjà référencé), définir `OPENAI_API_KEY`, puis redémarrer le service Django.
- Frontend : installer les dépendances et reconstruire/déployer React.
- Aucune migration n'est nécessaire : le modèle `AiAnalyseChat` existait déjà.
