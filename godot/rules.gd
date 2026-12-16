extends RefCounted

const COLORS := ["#ffce53", "#77dcc9", "#ff967e", "#c0a8fd"]

static func begin(names: Array, mode: String, stages: Array) -> Dictionary:
	var players := []
	for index in names.size():
		var groups := []
		for stage in stages:
			var bank: Array = stage.questions.duplicate()
			bank.shuffle()
			var selected := []
			for original in bank.slice(0, 2):
				var question: Dictionary = original.duplicate()
				var order := range(question.opcoes.size())
				order.shuffle()
				var options := []
				for option_index in order:
					options.append(question.opcoes[option_index])
				question.opcoes = options
				question.correta = order.find(int(original.correta))
				selected.append(question)
			groups.append(selected)
		players.append({
			"name": names[index], "color": COLORS[index], "stage": 0,
			"question": 0, "position": 0, "die": 0, "integrity": 100,
			"roadMessage": "O Peugeot está na partida.", "correct": 0, "answered": 0,
			"correctAtStageStart": 0, "answeredAtStageStart": 0, "phase": "roll",
			"choice": null, "questions": groups, "totalQuestions": groups.size() * 2,
			"breakdowns": 0, "rolls": 0, "expedition": null,
		})
	return {"mode": mode, "active": 0, "players": players}

static func pass_turn(session: Dictionary) -> Dictionary:
	for step in range(1, session.players.size() + 1):
		var index: int = (int(session.active) + step) % session.players.size()
		if session.players[index].phase not in ["finished", "left"]:
			session.active = index
			break
	return session

static func act(session: Dictionary, action: String, value: Variant, actor: Variant, route: Dictionary) -> Dictionary:
	if actor != session.active:
		return {}
	var player: Dictionary = session.players[int(session.active)]
	var stage := int(player.stage)
	match action:
		"roll":
			if player.phase != "roll":
				return {}
			roll(player, stage, route, session.mode)
		"answer":
			if player.phase != "question" or typeof(value) not in [TYPE_INT, TYPE_FLOAT]:
				return {}
			var question: Dictionary = player.questions[stage][int(player.question)]
			var choice := int(value)
			if choice != value or choice < 0 or choice >= question.opcoes.size():
				return {}
			player.choice = choice
			player.answered += 1
			if choice == int(question.correta):
				player.correct += 1
			else:
				player.integrity = maxi(0, int(player.integrity) - 25)
			player.phase = "feedback"
			if player.integrity == 0:
				player.phase = "broken"
				player.breakdowns += 1
		"next":
			if player.phase != "feedback":
				return {}
			player.choice = null
			if int(player.question) + 1 < player.questions[stage].size():
				player.question += 1
				player.phase = "question"
			elif stage + 1 < player.questions.size():
				player.stage += 1
				player.question = 0
				player.correctAtStageStart = player.correct
				player.answeredAtStageStart = player.answered
				player.phase = "roll" if session.mode == "solo" else "pass"
				player.roadMessage = "Parada concluída."
			else:
				player.phase = "finished"
				player.roadMessage = "Você chegou ao fim da rota!"
				pass_turn(session)
		"retry":
			if player.phase != "broken":
				return {}
			player.question = 0
			player.integrity = 100
			player.correct = player.correctAtStageStart
			player.answered = player.answeredAtStageStart
			player.phase = "question"
			player.choice = null
		"pass":
			if player.phase != "pass":
				return {}
			player.phase = "roll"
			player.expedition = null
			pass_turn(session)
		_:
			return {}
	return session

static func roll(player: Dictionary, stage: int, route: Dictionary, mode: String) -> void:
	var die := randi_range(1, 6)
	var checkpoint := int(route.checkpoints[stage])
	var position := mini(checkpoint, int(player.position) + die)
	var key := str(position)
	var stop: String = route.titles[stage] if position == checkpoint else route.roads.get(key, "Estrada")
	player.die = die
	player.rolls += 1
	player.position = position
	player.expedition = null
	player.roadMessage = "Dado: %d. Casa %d: %s." % [die, position, stop]
	if position == checkpoint:
		player.phase = "question"
		player.roadMessage += " Responda para seguir."
		return
	if stop == "Oficina":
		var repaired := repair(player, 10)
		player.roadMessage += " Reparo de +%d pontos." % repaired if repaired else " O carro já está inteiro."
	if route.expeditions.has(key):
		var deck: Array = route.expeditions[key]
		var card: Dictionary = deck.pick_random()
		var recovered := repair(player, int(card.repair))
		var message: String = card.prompt
		if recovered > 0:
			message += " +%d pontos de integridade." % recovered
		elif card.repair:
			message += " O carro já está com 100% de integridade."
		player.expedition = {"title": card.title, "text": message}
		player.roadMessage += " Carta de expedição."
	if mode != "solo":
		player.phase = "pass"

static func repair(player: Dictionary, amount: int) -> int:
	var recovered := mini(amount, 100 - int(player.integrity))
	player.integrity += recovered
	return recovered
