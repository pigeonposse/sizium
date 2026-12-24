( function initTheme() {

	try {

		var STORAGE_KEY = 'sizium:settings:v1'
		var stored      = window.localStorage.getItem( STORAGE_KEY )
		var theme       = 'system'
		var language

		if ( stored ) {

			var parsed = JSON.parse( stored )
			if ( parsed && ( parsed.theme === 'system' || parsed.theme === 'light' || parsed.theme === 'dark' ) )
				theme = parsed.theme
			if ( parsed && ( parsed.language === 'en' || parsed.language === 'es' ) )
				language = parsed.language

		}

		var prefersDark = window.matchMedia && window.matchMedia( '(prefers-color-scheme: dark)' ).matches
		var resolved    = theme === 'system' ? ( prefersDark ? 'dark' : 'light' ) : theme
		var root        = document.documentElement

		root.dataset.theme        = resolved
		root.style.colorScheme    = resolved
		root.classList.toggle( 'dark', resolved === 'dark' )
		if ( language ) root.lang = language

		var themeMeta = document.querySelector( 'meta[name="theme-color"]' )
		if ( themeMeta ) themeMeta.content = resolved === 'dark' ? '#0a081a' : '#f6f7ff'

		var schemeMeta = document.querySelector( 'meta[name="color-scheme"]' )
		if ( schemeMeta ) schemeMeta.content = resolved

	}
	catch {

		// Storage may be unavailable (private mode, blocked cookies, etc.).
		// The app still applies defaults after hydration.

	}

} )()
