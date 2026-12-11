# Abalma – Refonte UI/UX v2 (complète)

## Objectif
Design **plus pro**, **plus handy**, **100 % responsive**.

## Fichiers modifiés (ordre de la liste)

### Fondation
| Fichier | Améliorations |
|---------|---------------|
| `src/index.css` | Design system (tokens, dark mode, composants, grille, safe-area) |
| `src/pages/Header.jsx` | Glass header, hauteur tokenisée, hamburger accessible |
| `src/layouts/HomeLayout.jsx` | Paddings + safe-area |
| `src/styles/style.css` | Bottom nav + **dtabs** + **ap-form** overrides |
| `src/components/Button.jsx` | Nav tabs & CTA unifiés |
| `src/components/LoardingSpin.jsx` | Spinner + ProductCardSkeleton + ProductGridSkeleton |
| `src/pages/Footer.jsx` | Container tokens |
| `src/pages/HomeContain.jsx` | SectionCard / fond tokens |

### 1. Grille produits + skeletons
| Fichier | Améliorations |
|---------|---------------|
| `src/features/GridLayoutProducts.jsx` | ProductGridSkeleton au chargement initial |
| `src/features/ListProductCategory.jsx` | Grille `.product-grid` responsive (2→5 cols) |
| `src/components/ProductCard.jsx` | Card pro, dots média, hover, dark mode |

### 2. Subscription / Pro
| Fichier | Améliorations |
|---------|---------------|
| `src/pages/SubscriptionCard.jsx` | Cartes plans pro, badge recommandé, CTA brand, cancel propre |

### 3. Chat
| Fichier | Améliorations |
|---------|---------------|
| `src/features/MessageBoxChat.jsx` | Bulles gradient / card, fichiers, timestamps |
| `src/components/InputBoxChat.jsx` | Composer safe-area, focus, bouton send brand |

### 4. Dashboard & Profil
| Fichier | Améliorations |
|---------|---------------|
| `src/features/DashbordProfileUser.jsx` | Padding header, tabs pill pro (CSS) |
| `src/features/ProfilUser.jsx` | Shell card responsive + tokens |

### 5. Formulaire ajout produit
| Fichier | Améliorations |
|---------|---------------|
| `src/styles/style.css` (`.ap-*`) | Stepper, inputs 44px, boutons primary, cards |

### Auth
| Fichier | Améliorations |
|---------|---------------|
| `src/pages/Login.jsx` | Modal pro |
| `src/pages/Register.jsx` | Modal pro |

## Design System
- Brand : indigo → violet  
- Typo : Inter + Sora  
- Touch ≥ 44–48 px  
- Safe-area iOS/Android  
- Dark mode `.dark`  
- Classes : `.card`, `.btn-primary`, `.input`, `.product-grid`, `.skeleton`, `.container-app`

## Utilisation
```bash
# Fusionner artifacts/abalma-refonte/ dans le projet
npm install && npm start
```

## Note
Le zip backend n’était pas disponible dans l’environnement.

---
Mise à jour : 30 septembre 2026
