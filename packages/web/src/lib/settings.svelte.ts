export type Theme = 'system' | 'light' | 'dark'
export type Language = 'en' | 'es'

const en = {
	// Layout & navigation
	eyebrow                 : 'npm package inspector',
	subtitleHtml            : 'Find the true size of any <strong><a href="https://www.npmjs.com/" rel="noopener noreferrer" target="_blank">npm</a></strong> <i>package</i>.',
	subtitleSecondary       : 'All from your browser or your terminal.',
	openSource              : 'Open Source',
	freeMit                 : 'Free · MIT',
	serverless              : 'Serverless',
	donate                  : 'Donate',
	documentation           : 'Documentation',
	settings                : 'Settings',
	repository              : 'Repository',
	footerNav               : 'Footer navigation',
	// Header controls & modals
	docsTitle               : 'Documentation',
	docsSubtitle            : 'Everything you need to know about Sizium.',
	docsTabProject          : 'Project',
	docsTabCli              : 'CLI / Bin',
	docsTabLibrary          : 'Library',
	docsTabCommunity        : 'Community',
	docsProjectHeading      : 'What is Sizium?',
	docsProjectIntro        : 'Sizium shows how big an npm package really is once installed, including its full dependency tree.',
	docsProjectPoint1       : 'Total unpacked size of the package and every dependency',
	docsProjectPoint2       : 'Dependency breakdown sorted by size, level, and count',
	docsProjectPoint3       : 'Module type, TypeScript types, license, and install scripts',
	docsProjectPoint4       : 'Works with npm packages, package.json files, and local project folders',
	docsProjectSearchTitle  : 'Search, compare, and load local files',
	docsProjectSearch1      : 'Enter a package name, an npm URL, or a comma-separated list of packages.',
	docsProjectSearch2      : 'Drop a package.json file (local:package) or project folder (local-dir:folder). Files stay in your browser.',
	docsProjectSearch3      : 'Compare packages with commas: chalk, react, vite.',
	docsCommunityHeading    : 'Project & community',
	docsCommunityIntro      : 'Project links, author, and contributors are taken from the monorepo package.json.',
	docsProjectLinksTitle   : 'Project & links',
	docsProjectTeamTitle    : 'Author & contributors',
	docsProjectIssues       : 'Issues',
	docsProjectOrganization : 'Organization',
	docsProjectContributing : 'Contributing',
	docsProjectAuthor       : 'Author',
	docsProjectContributor  : 'Contributor',
	docsCliHeading          : 'Inspect from your terminal',
	docsCliIntro            : 'Run Sizium with your package manager — no install required. Separate packages with commas to compare them.',
	docsCliFlags            : 'Flags: -i, --input · -r, --res size|min-info|info|all|json · --time',
	docsCliHelp             : 'Run npx sizium --help to see every option.',
	docsLibraryHeading      : 'Use Sizium in your code',
	docsLibraryIntro        : 'Install the library or the lighter @sizium/core engine and inspect packages programmatically.',
	docsLibraryMore         : 'Full guides and API reference are available in the documentation.',
	docsOpen                : 'Open full documentation',
	close                   : 'Close',
	settingsTitle           : 'Settings',
	settingsSubtitle        : 'Customize how Sizium looks and reads.',
	settingsTheme           : 'Theme',
	settingsThemeDesc       : 'Choose a light, dark, or system theme.',
	themeSystem             : 'System',
	themeLight              : 'Light',
	themeDark               : 'Dark',
	settingsLanguage        : 'Language',
	settingsLanguageDesc    : 'Choose the interface language.',
	languageEnglish         : 'English',
	languageSpanish         : 'Español',
	settingsSaved           : 'Preferences are saved in this browser.',
	// Terminal CTA
	cliTitle                : 'Use Sizium in your terminal',
	cliShow                 : 'Show commands',
	cliHide                 : 'Hide commands',
	details                 : 'Details',
	resizePanel             : 'Resize results panel',
	cliIntro                : 'Pick your package manager. Separate packages with commas to compare them.',
	cliInstall              : 'Install',
	cliInspect              : 'Inspect',
	cliCompare              : 'Compare',
	cliCopy                 : 'Copy {manager} command: {command}',
	// Search & local files
	searchLabel             : 'Package name, local token, URL, or comma-separated list',
	searchPlaceholder       : 'Search an npm package, URL, or comma-separated list...',
	clearSearch             : 'Clear search',
	inspect                 : 'Inspect',
	dropzoneAria            : 'Load a local package',
	dropzoneTitle           : 'Drop a package.json or project folder',
	dropzoneLocalFile       : 'Local file',
	dropzoneLocalFolder     : 'Local folder',
	dropzoneFilesStay       : 'Files stay in your browser.',
	choosePackageJson       : 'Choose package.json',
	chooseFolder            : 'Choose folder',
	hintCompareWith         : 'Compare with',
	hintOr                  : 'or',
	hintFocus               : 'to focus',
	errorChooseJson         : 'Choose one or more valid JSON package files.',
	errorNoPackageJson      : 'No package.json was found in the selected project folder.',
	errorReadFolder         : 'Could not read the selected folder.',
	errorDropHint           : 'Drop a package.json file or a project folder that contains one.',
	errorLocalLoadTitle     : 'Could not load local package',
	errorLocalLoadDefault   : 'Could not read the dropped files.',
	loadingComparing        : 'Comparing',
	loadingResolving        : 'Resolving dependency tree for',
	errorPackageTitle       : 'Could not load the package',
	packageOverview         : 'Package overview',
	badgeLocalFile          : 'Local package.json',
	badgeLocalDir           : 'Local project folder',
	badgeUrl                : 'URL package.json',
	byAuthor                : 'by',
	downloadJson            : 'Download JSON',
	downloadPackageJson     : 'Download package JSON',
	installScriptsDetected  : 'Install lifecycle scripts detected',
	installScriptsPackage   : 'This package declares lifecycle scripts that run when it is installed.',
	installScriptsDeps      : 'One or more dependencies declare lifecycle scripts that run when they are installed.',
	installScriptsHint      : 'Review scripts before installing untrusted packages.',
	dependencies            : 'Dependencies',
	compareTabsLabel        : 'Choose a package to inspect its dependencies',
	removeCompare           : 'Remove {name} from comparison',
	compareTotalsHint       : 'Sum of all compared packages',
	compareTotalWeight      : 'Total weight',
	compareTotalPackages    : 'Packages',
	compareTotalDeps        : 'Dependencies',
	compareTotalUnpacked    : 'Unpacked',
	selectCompare           : 'Select {name} to view its dependencies',
	filteredFrom            : 'Filtered from {total} packages · sorted by {sort}',
	packagesInTree          : '{count} packages in the full tree · sorted by {sort}',
	showMore                : 'Show {count} more',
	showing                 : 'Showing {shown} of {total} packages',
	noDepsMatch             : 'No dependencies match',
	noDependenciesTitle     : 'No dependencies',
	noDependenciesDesc      : 'This package has no dependencies in its tree.',
	tryAnotherFilter        : 'Try another filter.',
	emptyTitle              : 'Inspect any npm package',
	emptyDesc               : 'Enter a package name, npm URL, or a comma-separated list of packages. You can also drop a local package.json ({local}) or a project folder ({localDir}) above.',
	emptyPoint1             : 'Private package? Drop its package.json or project folder',
	emptyPoint2             : 'Paste npm URLs like',
	emptyPoint3             : 'Compare packages with commas:',
	popularPackages         : 'Popular packages',
	// Sorting & filtering
	sortBy                  : 'Sort by',
	filter                  : 'Filter',
	filterPlaceholder       : 'Filter dependencies...',
	sortAtoz                : 'A-Z',
	sortZtoa                : 'Z-A',
	sortSize                : 'Package Size',
	sortLevel               : 'Dependency Level',
	sortDepsSize            : 'Dependency Size',
	sortDepsCount           : 'Dependency Count',
	// Comparison
	comparison              : 'Comparison',
	packagesCompared        : '{count} packages compared',
	compareSubtitle         : 'Compare total footprint and package metadata side by side.',
	unpacked                : 'Unpacked',
	packages                : 'Packages',
	module                  : 'Module',
	license                 : 'License',
	types                   : 'Types',
	moduleUnknown           : 'Unknown',
	yes                     : 'Yes',
	no                      : 'No',
	sourceLocalFile         : 'Local package.json',
	sourceLocalDir          : 'Local project folder',
	sourceUrl               : 'URL package.json',
	sourceRegistry          : 'npm registry',
	// Dependency cards
	installedBy             : 'Installed by',
	level                   : 'Level',
	esmDesc                 : 'ECMAScript Modules',
	commonjsDesc            : 'CommonJS Modules',
	typesDesc               : 'TypeScript definitions included',
	installScripts          : 'Install Scripts',
	authorLabel             : 'Author: {name}',
	viewOnNpm               : 'View on npm',
	unpkgCdn                : 'UnPKG CDN',
	homepage                : 'Homepage',
	sponsor                 : 'Sponsor',
	securityReport          : 'Security report',
	lifecycleTitle          : 'Lifecycle scripts',
	lifecycleDesc           : 'These scripts run during install and can modify the package or your system.',
	scripts                 : 'Scripts',
	// Local conflicts
	conflictTitle           : 'Local package already loaded',
	conflictDesc            : 'A local source with the same package name and version already exists. Do you want to overwrite it with the new file?',
	conflictLoaded          : 'Loaded',
	conflictNew             : 'New',
	conflictKeep            : 'Keep existing',
	conflictOverwrite       : 'Overwrite',
	// Error page
	errorNotFound           : 'Page not found',
	errorGeneric            : 'Something went wrong',
	errorGoHome             : 'Go to Home',
	errorPageDescription    : 'The page you are looking for does not exist or has moved.',
	showResults             : 'Show results',
	resultsPanel            : 'Results panel',
	statTotalSize           : 'Total size',
	statTreeSize            : '{size} KB in the full tree',
	statUnpackedPackage     : 'Unpacked package',
	statTreeShare           : '{size} KB · {percent}% of tree',
	statPackagesInstalled   : 'Packages installed',
	statNoDeps              : 'No dependencies installed',
	statDepsInstalled       : '{count} dependencies installed',
	statModuleType          : 'Module type',
	statTypesIncluded       : 'TypeScript types included',
	statNoTypes             : 'No bundled TypeScript types',
	errorPackageNotFound    : 'Package "{name}" was not found. Check the name and version and try again.',
	errorRegistryOffline    : 'The npm registry could not be reached. Check your connection and try again.',
	errorLocalDirUnloaded   : 'Local project folder "{name}" is not loaded in this session. Drop the project folder or choose it again to inspect it.',
	errorLocalFileUnloaded  : 'Local package "{name}" is not loaded in this session. Drop its package.json or choose it again to inspect it.',
	errorInvalidJson        : 'Could not read "{name}": the file must contain valid JSON.',
	errorInvalidPackageJson : '"{name}" must be a valid package.json with a "name" field.',
} as const

export type TranslationKey = keyof typeof en

const es: Record<TranslationKey, string> = {
	eyebrow                 : 'inspector de paquetes npm',
	subtitleHtml            : 'Descubre el tamaño real de cualquier <i>paquete</i> <strong><a href="https://www.npmjs.com/" rel="noopener noreferrer" target="_blank">npm</a></strong>.',
	subtitleSecondary       : 'Todo desde tu navegador o tu terminal.',
	openSource              : 'Código abierto',
	freeMit                 : 'Gratis · MIT',
	serverless              : 'Serverless',
	donate                  : 'Donar',
	documentation           : 'Documentación',
	settings                : 'Ajustes',
	repository              : 'Repositorio',
	footerNav               : 'Navegación del pie',
	docsTitle               : 'Documentación',
	docsSubtitle            : 'Todo lo que necesitas saber sobre Sizium.',
	docsTabProject          : 'Proyecto',
	docsTabCli              : 'CLI / Bin',
	docsTabLibrary          : 'Librería',
	docsTabCommunity        : 'Comunidad',
	docsProjectHeading      : '¿Qué es Sizium?',
	docsProjectIntro        : 'Sizium muestra el tamaño real de un paquete npm una vez instalado, incluyendo todo su árbol de dependencias.',
	docsProjectPoint1       : 'Tamaño total desempaquetado del paquete y cada dependencia',
	docsProjectPoint2       : 'Desglose de dependencias ordenado por tamaño, nivel y cantidad',
	docsProjectPoint3       : 'Tipo de módulo, tipos de TypeScript, licencia y scripts de instalación',
	docsProjectPoint4       : 'Funciona con paquetes npm, archivos package.json y carpetas locales',
	docsProjectSearchTitle  : 'Busca, compara y carga archivos locales',
	docsProjectSearch1      : 'Introduce un nombre de paquete, una URL de npm o una lista separada por comas.',
	docsProjectSearch2      : 'Suelta un package.json (local:package) o una carpeta de proyecto (local-dir:folder). Los archivos se quedan en tu navegador.',
	docsProjectSearch3      : 'Compara paquetes con comas: chalk, react, vite.',
	docsCommunityHeading    : 'Proyecto y comunidad',
	docsCommunityIntro      : 'Los enlaces del proyecto, el autor y los colaboradores se toman del package.json del monorepo.',
	docsProjectLinksTitle   : 'Proyecto y enlaces',
	docsProjectTeamTitle    : 'Autor y colaboradores',
	docsProjectIssues       : 'Incidencias',
	docsProjectOrganization : 'Organización',
	docsProjectContributing : 'Contribuir',
	docsProjectAuthor       : 'Autor',
	docsProjectContributor  : 'Colaborador',
	docsCliHeading          : 'Inspecciona desde tu terminal',
	docsCliIntro            : 'Ejecuta Sizium con tu gestor de paquetes — sin instalación. Separa paquetes con comas para compararlos.',
	docsCliFlags            : 'Opciones: -i, --input · -r, --res size|min-info|info|all|json · --time',
	docsCliHelp             : 'Ejecuta npx sizium --help para ver todas las opciones.',
	docsLibraryHeading      : 'Usa Sizium en tu código',
	docsLibraryIntro        : 'Instala la librería o el motor más ligero @sizium/core e inspecciona paquetes mediante código.',
	docsLibraryMore         : 'Las guías completas y la referencia de la API están en la documentación.',
	docsOpen                : 'Abrir documentación completa',
	close                   : 'Cerrar',
	settingsTitle           : 'Ajustes',
	settingsSubtitle        : 'Personaliza el aspecto y el idioma de Sizium.',
	settingsTheme           : 'Tema',
	settingsThemeDesc       : 'Elige un tema claro, oscuro o el del sistema.',
	themeSystem             : 'Sistema',
	themeLight              : 'Claro',
	themeDark               : 'Oscuro',
	settingsLanguage        : 'Idioma',
	settingsLanguageDesc    : 'Elige el idioma de la interfaz.',
	languageEnglish         : 'English',
	languageSpanish         : 'Español',
	settingsSaved           : 'Las preferencias se guardan en este navegador.',
	cliTitle                : 'Usa Sizium en tu terminal',
	cliShow                 : 'Ver comandos',
	cliHide                 : 'Ocultar comandos',
	details                 : 'Detalles',
	resizePanel             : 'Redimensionar panel de resultados',
	cliIntro                : 'Elige tu gestor de paquetes. Separa paquetes con comas para compararlos.',
	cliInstall              : 'Instalar',
	cliInspect              : 'Inspeccionar',
	cliCompare              : 'Comparar',
	cliCopy                 : 'Copiar comando de {manager}: {command}',
	searchLabel             : 'Nombre de paquete, token local, URL o lista separada por comas',
	searchPlaceholder       : 'Busca un paquete npm, URL o lista separada por comas...',
	clearSearch             : 'Limpiar búsqueda',
	inspect                 : 'Inspeccionar',
	dropzoneAria            : 'Cargar un paquete local',
	dropzoneTitle           : 'Suelta un package.json o una carpeta de proyecto',
	dropzoneLocalFile       : 'Archivo local',
	dropzoneLocalFolder     : 'Carpeta local',
	dropzoneFilesStay       : 'Los archivos se quedan en tu navegador.',
	choosePackageJson       : 'Elegir package.json',
	chooseFolder            : 'Elegir carpeta',
	hintCompareWith         : 'Compara con',
	hintOr                  : 'o',
	hintFocus               : 'para enfocar',
	errorChooseJson         : 'Elige uno o más archivos JSON válidos.',
	errorNoPackageJson      : 'No se encontró package.json en la carpeta seleccionada.',
	errorReadFolder         : 'No se pudo leer la carpeta seleccionada.',
	errorDropHint           : 'Suelta un archivo package.json o una carpeta de proyecto que lo contenga.',
	errorLocalLoadTitle     : 'No se pudo cargar el paquete local',
	errorLocalLoadDefault   : 'No se pudieron leer los archivos soltados.',
	loadingComparing        : 'Comparando',
	loadingResolving        : 'Resolviendo el árbol de dependencias de',
	errorPackageTitle       : 'No se pudo cargar el paquete',
	packageOverview         : 'Resumen del paquete',
	badgeLocalFile          : 'package.json local',
	badgeLocalDir           : 'Carpeta de proyecto local',
	badgeUrl                : 'package.json por URL',
	byAuthor                : 'por',
	downloadJson            : 'Descargar JSON',
	downloadPackageJson     : 'Descargar JSON del paquete',
	installScriptsDetected  : 'Scripts de ciclo de vida detectados',
	installScriptsPackage   : 'Este paquete declara scripts de ciclo de vida que se ejecutan al instalarse.',
	installScriptsDeps      : 'Una o más dependencias declaran scripts de ciclo de vida que se ejecutan al instalarse.',
	installScriptsHint      : 'Revisa los scripts antes de instalar paquetes no confiables.',
	dependencies            : 'Dependencias',
	compareTabsLabel        : 'Elige un paquete para ver sus dependencias',
	removeCompare           : 'Quitar {name} de la comparación',
	compareTotalsHint       : 'Suma de todos los paquetes comparados',
	compareTotalWeight      : 'Peso total',
	compareTotalPackages    : 'Paquetes',
	compareTotalDeps        : 'Dependencias',
	compareTotalUnpacked    : 'Desempaquetado',
	selectCompare           : 'Seleccionar {name} para ver sus dependencias',
	filteredFrom            : 'Filtrado de {total} paquetes · ordenado por {sort}',
	packagesInTree          : '{count} paquetes en el árbol completo · ordenado por {sort}',
	showMore                : 'Mostrar {count} más',
	showing                 : 'Mostrando {shown} de {total} paquetes',
	noDepsMatch             : 'Ninguna dependencia coincide con',
	noDependenciesTitle     : 'Sin dependencias',
	noDependenciesDesc      : 'Este paquete no tiene dependencias en su árbol.',
	tryAnotherFilter        : 'Prueba otro filtro.',
	emptyTitle              : 'Inspecciona cualquier paquete npm',
	emptyDesc               : 'Introduce un nombre de paquete, URL de npm o una lista separada por comas. También puedes soltar un package.json local ({local}) o una carpeta de proyecto ({localDir}) arriba.',
	emptyPoint1             : '¿Paquete privado? Suelta su package.json o carpeta de proyecto',
	emptyPoint2             : 'Pega URLs de npm como',
	emptyPoint3             : 'Compara paquetes con comas:',
	popularPackages         : 'Paquetes populares',
	sortBy                  : 'Ordenar por',
	filter                  : 'Filtrar',
	filterPlaceholder       : 'Filtrar dependencias...',
	sortAtoz                : 'A-Z',
	sortZtoa                : 'Z-A',
	sortSize                : 'Tamaño del paquete',
	sortLevel               : 'Nivel de dependencia',
	sortDepsSize            : 'Tamaño de dependencias',
	sortDepsCount           : 'Cantidad de dependencias',
	comparison              : 'Comparación',
	packagesCompared        : '{count} paquetes comparados',
	compareSubtitle         : 'Compara el tamaño total y los metadatos de los paquetes lado a lado.',
	unpacked                : 'Desempaquetado',
	packages                : 'Paquetes',
	module                  : 'Módulo',
	license                 : 'Licencia',
	types                   : 'Tipos',
	moduleUnknown           : 'Desconocido',
	yes                     : 'Sí',
	no                      : 'No',
	sourceLocalFile         : 'package.json local',
	sourceLocalDir          : 'Carpeta de proyecto local',
	sourceUrl               : 'package.json por URL',
	sourceRegistry          : 'registro npm',
	installedBy             : 'Instalado por',
	level                   : 'Nivel',
	esmDesc                 : 'Módulos ECMAScript',
	commonjsDesc            : 'Módulos CommonJS',
	typesDesc               : 'Definiciones de TypeScript incluidas',
	installScripts          : 'Scripts de instalación',
	authorLabel             : 'Autor: {name}',
	viewOnNpm               : 'Ver en npm',
	unpkgCdn                : 'CDN UnPKG',
	homepage                : 'Página web',
	sponsor                 : 'Patrocinar',
	securityReport          : 'Informe de seguridad',
	lifecycleTitle          : 'Scripts de ciclo de vida',
	lifecycleDesc           : 'Estos scripts se ejecutan durante la instalación y pueden modificar el paquete o tu sistema.',
	scripts                 : 'Scripts',
	conflictTitle           : 'Ya hay un paquete local cargado',
	conflictDesc            : 'Ya existe una fuente local con el mismo nombre y versión de paquete. ¿Quieres sobrescribirla con el archivo nuevo?',
	conflictLoaded          : 'Cargado',
	conflictNew             : 'Nuevo',
	conflictKeep            : 'Mantener actual',
	conflictOverwrite       : 'Sobrescribir',
	errorNotFound           : 'Página no encontrada',
	errorGeneric            : 'Algo salió mal',
	errorGoHome             : 'Ir al inicio',
	errorPageDescription    : 'La página que buscas no existe o se ha movido.',
	showResults             : 'Mostrar resultados',
	resultsPanel            : 'Panel de resultados',
	statTotalSize           : 'Tamaño total',
	statTreeSize            : '{size} KB en el árbol completo',
	statUnpackedPackage     : 'Paquete desempaquetado',
	statTreeShare           : '{size} KB · {percent}% del árbol',
	statPackagesInstalled   : 'Paquetes instalados',
	statNoDeps              : 'Sin dependencias instaladas',
	statDepsInstalled       : '{count} dependencias instaladas',
	statModuleType          : 'Tipo de módulo',
	statTypesIncluded       : 'Tipos de TypeScript incluidos',
	statNoTypes             : 'Sin tipos de TypeScript incluidos',
	errorPackageNotFound    : 'No se encontró el paquete "{name}". Comprueba el nombre y la versión e inténtalo de nuevo.',
	errorRegistryOffline    : 'No se pudo contactar con el registro npm. Comprueba tu conexión e inténtalo de nuevo.',
	errorLocalDirUnloaded   : 'La carpeta de proyecto local "{name}" no está cargada en esta sesión. Suelta la carpeta o elígela de nuevo para inspeccionarla.',
	errorLocalFileUnloaded  : 'El paquete local "{name}" no está cargado en esta sesión. Suelta su package.json o elígelo de nuevo para inspeccionarlo.',
	errorInvalidJson        : 'No se pudo leer "{name}": el archivo debe contener JSON válido.',
	errorInvalidPackageJson : '"{name}" debe ser un package.json válido con un campo "name".',
}

const dictionaries: Record<Language, Record<TranslationKey, string>> = {
	en,
	es,
}

const STORAGE_KEY = 'sizium:settings:v1'

const isTheme    = ( value: unknown ): value is Theme => value === 'system' || value === 'light' || value === 'dark'
const isLanguage = ( value: unknown ): value is Language => value === 'en' || value === 'es'

export const composeText = ( template: string, vars?: Record<string, string | number> ) => {

	if ( !vars ) return template
	return template.replace( /\{(\w+)\}/g, ( match, key: string ) => {

		const value = vars[key]
		return value === undefined ? match : String( value )

	} )

}

class AppSettings {

	theme    : Theme    = $state( 'system' )
	language : Language = $state( 'en' )

	#initialized = false

	init() {

		if ( this.#initialized || typeof window === 'undefined' ) return
		this.#initialized = true

		try {

			const stored = window.localStorage.getItem( STORAGE_KEY )
			if ( stored ) {

				const parsed = JSON.parse( stored ) as { theme? : unknown
					language?                                      : unknown }
				if ( isTheme( parsed.theme ) ) this.theme = parsed.theme
				if ( isLanguage( parsed.language ) ) this.language = parsed.language

			}

		}
		catch {

			// Storage may be unavailable; defaults are used.

		}

		window.matchMedia( '(prefers-color-scheme: dark)' ).addEventListener( 'change', () => {

			if ( this.theme === 'system' ) this.#apply()

		} )
		this.#apply()

	}

	setTheme( theme: Theme ) {

		this.theme = theme
		this.#save()
		this.#apply()

	}

	setLanguage( language: Language ) {

		this.language = language
		this.#save()
		this.#apply()

	}

	#save() {

		if ( typeof window === 'undefined' ) return
		try {

			window.localStorage.setItem( STORAGE_KEY, JSON.stringify( {
				theme    : this.theme,
				language : this.language,
			} ) )

		}
		catch {

			// Ignore storage failures.

		}

	}

	#apply() {

		if ( typeof document === 'undefined' ) return
		const root        = document.documentElement
		const prefersDark = window.matchMedia( '(prefers-color-scheme: dark)' ).matches
		const resolved    = this.theme === 'system' ? prefersDark ? 'dark' : 'light' : this.theme

		root.dataset.theme = resolved
		root.classList.toggle( 'dark', resolved === 'dark' )
		root.lang              = this.language
		root.style.colorScheme = resolved

		const themeMeta = document.querySelector<HTMLMetaElement>( 'meta[name="theme-color"]' )
		if ( themeMeta ) themeMeta.content = resolved === 'dark' ? '#0a081a' : '#f6f7ff'

		const schemeMeta = document.querySelector<HTMLMetaElement>( 'meta[name="color-scheme"]' )
		if ( schemeMeta ) schemeMeta.content = resolved

	}

}

export const settings = new AppSettings()

/**
 * Translates a dictionary key using the active interface language.
 *
 * @param   {TranslationKey}                  key    - Translation key.
 * @param   {Record<string, string | number>} [vars] - Template variables.
 * @returns {string}                                 Translated string.
 */
export const t = ( key: TranslationKey, vars?: Record<string, string | number> ) => {

	return composeText( dictionaries[settings.language][key] ?? en[key] ?? key, vars )

}

const SORT_KEYS: Record<string, TranslationKey> = {
	'atoz'      : 'sortAtoz',
	'ztoa'      : 'sortZtoa',
	'size'      : 'sortSize',
	'level'     : 'sortLevel',
	'dep-size'  : 'sortDepsSize',
	'dep-count' : 'sortDepsCount',
}

/**
 * Returns the localized label for a sort identifier.
 *
 * @param   {string} sort - Sort identifier.
 * @returns {string}      Localized label.
 */
export const getSortLabel = ( sort: string ) => t( SORT_KEYS[sort] ?? 'sortLevel' )
