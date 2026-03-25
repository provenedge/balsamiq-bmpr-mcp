/**
 * Balsamiq control type catalog.
 * Maps typeID prefixes to human-readable categories and descriptions.
 */

export const CONTROL_CATEGORIES: Record<string, string> = {
	// Containers
	"com.balsamiq.mockups::BrowserWindow": "Browser Window",
	"com.balsamiq.mockups::TitleWindow": "Dialog/Window",
	"com.balsamiq.mockups::Canvas": "Canvas/Panel",
	"com.balsamiq.mockups::TabBar": "Tab Bar",
	"com.balsamiq.mockups::Accordion": "Accordion",
	"com.balsamiq.mockups::FieldSet": "Field Set",
	"com.balsamiq.mockups::ModalScreen": "Modal Overlay",
	"com.balsamiq.mockups::VerticalTabBar": "Vertical Tab Bar",

	// Navigation
	"com.balsamiq.mockups::ButtonBar": "Button Bar",
	"com.balsamiq.mockups::LinkBar": "Link Bar",
	"com.balsamiq.mockups::BreadCrumbs": "Breadcrumbs",
	"com.balsamiq.mockups::Tabs": "Tabs",
	"com.balsamiq.mockups::MenuBar": "Menu Bar",
	"com.balsamiq.mockups::Menu": "Menu",
	"com.balsamiq.mockups::SiteMap": "Site Map",
	"com.balsamiq.mockups::Pagination": "Pagination",

	// Text & Labels
	"com.balsamiq.mockups::Label": "Label",
	"com.balsamiq.mockups::Title": "Title",
	"com.balsamiq.mockups::SubTitle": "Subtitle",
	"com.balsamiq.mockups::Paragraph": "Paragraph",
	"com.balsamiq.mockups::TextBlock": "Text Block",

	// Inputs
	"com.balsamiq.mockups::TextInput": "Text Input",
	"com.balsamiq.mockups::TextArea": "Text Area",
	"com.balsamiq.mockups::SearchBox": "Search Box",
	"com.balsamiq.mockups::NumericStepper": "Numeric Stepper",
	"com.balsamiq.mockups::DateChooser": "Date Picker",
	"com.balsamiq.mockups::ComboBox": "Dropdown/Select",
	"com.balsamiq.mockups::List": "List",
	"com.balsamiq.mockups::RadioButton": "Radio Button",
	"com.balsamiq.mockups::RadioButtonGroup": "Radio Button Group",
	"com.balsamiq.mockups::CheckBox": "Checkbox",
	"com.balsamiq.mockups::CheckBoxGroup": "Checkbox Group",
	"com.balsamiq.mockups::Switch": "Toggle Switch",
	"com.balsamiq.mockups::Slider": "Slider",
	"com.balsamiq.mockups::ColorPicker": "Color Picker",

	// Actions
	"com.balsamiq.mockups::Button": "Button",
	"com.balsamiq.mockups::Link": "Link",
	"com.balsamiq.mockups::Icon": "Icon",
	"com.balsamiq.mockups::IconAndTextButton": "Icon + Text Button",

	// Data Display
	"com.balsamiq.mockups::DataGrid": "Data Grid/Table",
	"com.balsamiq.mockups::Tree": "Tree View",
	"com.balsamiq.mockups::TagCloud": "Tag Cloud",
	"com.balsamiq.mockups::ProgressBar": "Progress Bar",
	"com.balsamiq.mockups::Chart": "Chart",
	"com.balsamiq.mockups::BarChart": "Bar Chart",
	"com.balsamiq.mockups::ColumnChart": "Column Chart",
	"com.balsamiq.mockups::LineChart": "Line Chart",
	"com.balsamiq.mockups::PieChart": "Pie Chart",

	// Media
	"com.balsamiq.mockups::Image": "Image",
	"com.balsamiq.mockups::VideoPlayer": "Video Player",
	"com.balsamiq.mockups::Webcam": "Webcam",

	// Layout
	"com.balsamiq.mockups::HRule": "Horizontal Rule",
	"com.balsamiq.mockups::VRule": "Vertical Rule",
	"com.balsamiq.mockups::Spacer": "Spacer",
	"com.balsamiq.mockups::Rectangle": "Rectangle",
	"com.balsamiq.mockups::RoundedRectangle": "Rounded Rectangle",
	"com.balsamiq.mockups::Circle": "Circle",
	"com.balsamiq.mockups::Arrow": "Arrow",
	"com.balsamiq.mockups::CallOut": "Callout",
	"com.balsamiq.mockups::StickyNote": "Sticky Note",
	"com.balsamiq.mockups::Tooltip": "Tooltip",

	// Feedback
	"com.balsamiq.mockups::Alert": "Alert",
	"com.balsamiq.mockups::HelpButton": "Help Button",

	// Mobile
	"com.balsamiq.mockups::iPhone": "iPhone",
	"com.balsamiq.mockups::IPad": "iPad",

	// Markup
	"com.balsamiq.mockups::MarkupText": "Markup Text",
	"com.balsamiq.mockups::RedX": "Red X (Deleted)",
	"com.balsamiq.mockups::Curly Brace": "Curly Brace",
};

/** Get a human-readable name for a typeID, falling back to the short name */
export function controlTypeName(typeID: string): string {
	if (CONTROL_CATEGORIES[typeID]) {
		return CONTROL_CATEGORIES[typeID];
	}
	// Extract the short name after "::"
	const parts = typeID.split("::");
	return parts[parts.length - 1] ?? typeID;
}
