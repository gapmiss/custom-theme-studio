import CustomThemeStudioPlugin from '../main';
import { CSSVariable } from '../settings';
import { generateUniqueId } from '../utils';
import obsidianCSSVariables from './obsidianCSSVariables.json';

export interface cssCategory {
	category: string;
	title: string;
	tag: string;
	help: DocumentFragment | null;
}

interface CssVariable {
	cat: string;
	variable: string;
	default: string;
}

// Utility to build a help fragment
function createHelpFragment(text: string, parent = '', category = ''): DocumentFragment {
	const helpFragment = createFragment();

	if (text !== '') {
		helpFragment.append(text);
		return helpFragment;
	}

	if (parent && category) {
		const link = helpFragment.createEl('a');
		link.className = 'external-link';
		link.href = `https://docs.obsidian.md/Reference/CSS+variables/${parent}/${category}`;
		link.textContent = `${category} - Developer Documentation`;
		link.setAttribute('aria-label', `https://docs.obsidian.md/Reference/${parent}/${category}`);
		link.setAttribute('data-tooltip-position', 'top');
		link.setAttribute('tabindex', '0');
		helpFragment.appendChild(link);
	}

	return helpFragment;
}

const variableCategories: Record<string, { text?: string; parent?: string; category?: string }> = {
	animation: { parent: 'Foundations', category: 'Animation', text: 'Animation variables' },
	bases: { parent: 'Editor', category: 'Bases' },
	blockquote: { parent: 'Editor', category: 'Blockquote' },
	blurs: { parent: 'Foundations', category: 'Blurs', text: 'Blurs variables' },
	borders: { parent: 'Foundations', category: 'Borders' },
	button: { parent: 'Components', category: 'Button' },
	callout: { parent: 'Editor', category: 'Callout' },
	canvas: { parent: 'Plugins', category: 'Canvas' },
	checkbox: { parent: 'Components', category: 'Checkbox' },
	code: { parent: 'Editor', category: 'Code' },
	collapse: { parent: 'Components', category: 'Collapse', text: 'Collapse icon variables' },
	colorinput: { parent: 'Components', category: 'Color+input' },
	colors: { parent: 'Foundations', category: 'Colors' },
	cts: { parent: 'CTS', category: 'Custom Theme Studio plugin', text: 'Variables for the element selector and highlighted element' },
	cursor: { parent: 'Foundations', category: 'Cursor' },
	custom: { parent: 'CTS', category: 'Custom variables', text: 'Custom variables' },
	datepicker: { parent: 'Components', category: 'Date+picker', text: 'Date picker variables' },
	deprecated: { parent: 'Foundations', category: 'Deprecated', text: 'Older variables that still work so existing themes don\'t break.' },
	dialog: { parent: 'Components', category: 'Dialog' },
	divider: { parent: 'Window', category: 'Divider' },
	dragging: { parent: 'Components', category: 'Dragging' },
	dropdowns: { parent: 'Components', category: 'Dropdowns' },
	embed: { parent: 'Editor', category: 'Embed' },
	file: { parent: 'Editor', category: 'File' },
	fileexplorer: { parent: 'Plugins', category: 'File+explorer' },
	flair: { parent: 'Components', category: 'Flair', text: 'Flair variables' },
	footnote: { parent: 'Editor', category: 'Footnote' },
	graph: { parent: 'Plugins', category: 'Graph' },
	headings: { parent: 'Editor', category: 'Headings' },
	highlight: { parent: 'Editor', category: 'Highlights', text: 'Highlight background variables' },
	hotkey: { parent: 'Components', category: 'Hotkeys', text: 'Hotkey variables' },
	horizontalrule: { parent: 'Editor', category: 'Horizontal+rule' },
	icons: { parent: 'Foundations', category: 'Icons' },
	images: { parent: 'Editor', category: 'Images', text: 'Image variables' },
	indentation: { parent: 'Components', category: 'Indentation+guides' },
	inlinetitle: { parent: 'Editor', category: 'Inline+title' },
	layers: { parent: 'Foundations', category: 'Layers' },
	lightbox: { parent: 'Components', category: 'Lightbox', text: 'Lightbox variables' },
	link: { parent: 'Editor', category: 'Link' },
	list: { parent: 'Editor', category: 'List' },
	menu: { parent: 'Components', category: 'Menus', text: 'Menu variables' },
	mermaid: { parent: 'Editor', category: 'Mermaid', text: 'Mermaid diagram variables' },
	modal: { parent: 'Components', category: 'Modal' },
	multiselect: { parent: 'Components', category: 'Multi-select' },
	navigation: { parent: 'Components', category: 'Navigation' },
	notice: { parent: 'Components', category: 'Notices', text: 'Notice variables' },
	pdf: { parent: 'Plugins', category: 'PDF', text: 'PDF viewer variables' },
	popover: { parent: 'Components', category: 'Popover' },
	prompt: { parent: 'Components', category: 'Prompt' },
	properties: { parent: 'Editor', category: 'Properties' },
	radiuses: { parent: 'Foundations', category: 'Radiuses' },
	raised: { parent: 'Foundations', category: 'Raised', text: 'Raised variables' },
	ribbon: { parent: 'Window', category: 'Ribbon' },
	scrollbar: { parent: 'Window', category: 'Scrollbar' },
	search: { parent: 'Plugins', category: 'Search' },
	settinggroup: { parent: 'Components', category: 'Settings group', text: 'Settings group variables'},
	sidebar: { parent: 'Window', category: 'Sidebar' },
	slider: { parent: 'Components', category: 'Slider' },
	spacing: { parent: 'Foundations', category: 'Spacing' },
	statusbar: { parent: 'Window', category: 'Status+bar' },
	suggestion: { parent: 'components', category: 'Suggestion', text: 'Suggestion variables'},
	sync: { parent: 'Plugins', category: 'Sync' },
	table: { parent: 'Editor', category: 'Table' },
	tabs: { parent: 'Components', category: 'Tabs' },
	tabswitcher: { parent: 'Mobile', category: 'Tab Switcher', text: 'Tab switcher variables' },
	tag: { parent: 'Editor', category: 'Tag' },
	textinput: { parent: 'Components', category: 'Text+input' },
	toggle: { parent: 'Components', category: 'Toggle' },
	tooltip: { parent: 'Components', category: 'Tooltips', text: 'Tooltip variables' },
	themelight: { parent: 'Theme-light', category: 'Theme - light', text: 'Variables specifically for light theme' },
	themedark: { parent: 'Theme-dark', category: 'Theme - dark', text: 'Variables specifically for dark theme' },
	touch: { parent: 'Mobile', category: 'Touch', text: 'Touch variables' },
	view: { parent: 'Foundations', category: 'View', text: 'View variables'},
	typography: { parent: 'Foundations', category: 'Typography' },
	vaultprofile: { parent: 'Window', category: 'Vault+profile' },
	windowframe: { parent: 'Window', category: 'Window+frame' },
	workspace: { parent: 'Window', category: 'Workspace' },
};

const dynamicCategories: cssCategory[] = Object.entries(variableCategories).map(
	([key, { text = '', parent = '', category = '' }]): cssCategory => ({
		category: key,
		title: category,
		tag: parent.toLowerCase(),
		help: createHelpFragment(text, parent, category),
	})
);

// Sort all categories by title
export const allCategories: cssCategory[] = dynamicCategories.sort((a, b) =>
	a.title.localeCompare(b.title)
);

export interface cssVariable {
	cat: string;
	variable: string;
	default: string;
}

export const cssVariableDefaults: CssVariable[] = Object.entries(obsidianCSSVariables).flatMap(
	([cat, group]) =>
		Object.entries(group).map(([variable, defaultVal]) => ({
			cat,
			variable,
			default: defaultVal,
		}))
);

export class CSSVariableManager {
	plugin: CustomThemeStudioPlugin;

	constructor(plugin: CustomThemeStudioPlugin) {
		this.plugin = plugin;
	}

	/**
	 * Update a CSS variable value
	 */
	updateVariable(uuid: string | undefined, name: string, value: string, parent: string): void {

		const customVars: CSSVariable[] = this.plugin.settings.cssVariables ?? [];
		if (!this.plugin.settings.cssVariables) {
			this.plugin.settings.cssVariables = customVars;
		}

		const updateVar = (target: CSSVariable, newName: string, newValue: string) => {
			target.variable = newName;
			target.value = newValue;
		};

		const removeVarByUUID = (targetUuid: string) => {
			const index = customVars.findIndex(el => el.uuid === targetUuid);
			if (index !== -1) customVars.splice(index, 1);
		};

		if (uuid) {
			const existing = customVars.find(el => el.uuid === uuid);
			if (!existing) return;

			if (value !== '') {
				updateVar(existing, name, value);
			} else {
				removeVarByUUID(uuid);
			}

		} else {
			const existing = customVars.find(el => el.variable === name && el.parent === parent);

			if (existing) {
				if (value !== '') {
					updateVar(existing, name, value);
				} else if (existing.uuid) {
					removeVarByUUID(existing.uuid);
				}

			} else if (value !== '') {
				// Case 3: New variable (name + parent combination does not exist)
				const obj: CSSVariable = {
					uuid: generateUniqueId(),
					parent,
					variable: name,
					value
				};
				customVars.push(obj); // Add the new variable to the list
			}
		}
		void this.plugin.saveSettings();
	}

	snippetManagerVars(): string {
		// https://stackoverflow.com/questions/26089258/ace-editor-manually-adding-snippets/66923593#66923593
		// https://ace.c9.io/build/kitchen-sink.html
		let snippetContent: string = '';
		cssVariableDefaults.forEach((variable) => {
			snippetContent += 'snippet ' + variable.variable + '\n';
			snippetContent += '\t' + variable.variable + '\n';
		});
		return snippetContent;
	}

}

