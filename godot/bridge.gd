extends Node

const Rules = preload("res://rules.gd")
var callback: JavaScriptObject

func _ready() -> void:
	if OS.has_feature("web"):
		callback = JavaScriptBridge.create_callback(_handle_request)
		JavaScriptBridge.get_interface("window").registerRotaGodot(callback)

func _handle_request(args: Array) -> void:
	var request: Dictionary = JSON.parse_string(args[0])
	var result: Dictionary
	match request.command:
		"begin":
			result = Rules.begin(request.names, request.mode, request.stages)
		"action":
			result = Rules.act(request.match_state, request.action, request.value, request.actor, request.route)
		"pass_turn":
			result = Rules.pass_turn(request.match_state)
	JavaScriptBridge.get_interface("window").receiveRotaGodot(JSON.stringify(result))
